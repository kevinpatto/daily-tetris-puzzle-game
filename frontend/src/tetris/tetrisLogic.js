/* entirely generated from GPT-6 Luna, TODO: review */
import {Piece} from "./tetrisPiece.js"

export const BOARD_ROWS = 23;
export const BOARD_COLS = 10;
export const PIECE_IDS = [1, 2, 3, 4, 5, 6, 7];
export const FINAL_PIECE_ID = 1;

export function createEmptyBoard(rows = BOARD_ROWS, cols = BOARD_COLS) {
    return Array.from({ length: rows }, () => Array(cols).fill(0));
}

export function fillStarterBoard(board, gameInfo) {
    if (!Array.isArray(board) || board.length === 0) {
        throw new TypeError("board must be a non-empty 2D array.");
    }

    const cols = board[0].length;
    const sourceRows = gameInfo.starting_board;

    if (!Array.isArray(sourceRows)) {
        throw new TypeError("gameInfo.starting_board must be an array.");
    }

    for (const row of board) {
        if (!Array.isArray(row) || row.length !== cols) {
            throw new TypeError("board must be a rectangular 2D array.");
        }
        row.fill(0);
    }

    // Starting rows are stored bottom-up; the board is stored top-down.
    sourceRows.slice(0, board.length).forEach((encodedRow, rowIndex) => {
        const values = typeof encodedRow === "string"
            ? [...encodedRow].map(Number)
            : encodedRow;

        if (
            !Array.isArray(values)
            || values.length !== cols
            || values.some((cell) => !Number.isInteger(cell) || cell < 0 || cell > 8)
        ) {
            throw new TypeError(
                `starting_board row ${rowIndex} must contain ${cols} cells encoded 0–8.`,
            );
        }

        board[board.length - 1 - rowIndex] = [...values];
    });

    return board;
}

export function fillSequenceArray(gameInfo) {
    const source = gameInfo.piece_sequence;
    const rawSequence = Array.isArray(source)
        ? source.join("")
        : source;

    if (typeof rawSequence !== "string" || !/^[1-7]{49}$/.test(rawSequence)) {
        throw new TypeError(
            "gameInfo.piece_sequence must contain exactly 49 piece IDs (digits 1–7).",
        );
    }

    // Every puzzle ends with a line piece. This makes the playable sequence 50 pieces.
    return [...rawSequence, String(FINAL_PIECE_ID)].map(Number);
}

export function getNextPiece(sequence, sequenceCount) {
    if (!Array.isArray(sequence)) {
        throw new TypeError("sequence must be an array.");
    }

    if (!Number.isInteger(sequenceCount) || sequenceCount < 0) {
        throw new RangeError("sequenceCount must be a non-negative integer.");
    }

    if (sequenceCount >= sequence.length) {
        return null;
    }

    const pieceId = sequence[sequenceCount];
    if (!Number.isInteger(pieceId) || pieceId < 1 || pieceId > 7) {
        throw new RangeError(`Invalid piece ID at sequence index ${sequenceCount}.`);
    }

    return {
        piece: new Piece(pieceId),
        sequenceCount: sequenceCount + 1,
    };
}

export function canPlacePiece(board, piece, row = piece.row, col = piece.col) {
    for (let pieceRow = 0; pieceRow < piece.shape.length; pieceRow++) {
        for (let pieceCol = 0; pieceCol < piece.shape[pieceRow].length; pieceCol++) {
            const cell = piece.shape[pieceRow][pieceCol];
            if (cell === 0) {
                continue;
            }

            const boardRow = row + pieceRow;
            const boardCol = col + pieceCol;

            if (
                boardRow < 0
                || boardRow >= board.length
                || boardCol < 0
                || boardCol >= board[0].length
                || board[boardRow][boardCol] !== 0
            ) {
                return false;
            }
        }
    }

    return true;
}

export function movePiece(board, piece, rowDelta, colDelta) {
    const nextRow = piece.row + rowDelta;
    const nextCol = piece.col + colDelta;

    if (!canPlacePiece(board, piece, nextRow, nextCol)) {
        return false;
    }

    piece.row = nextRow;
    piece.col = nextCol;
    return true;
}

export function rotatePiece(board, piece, direction = "clockwise") {
    const oldShape = piece.shape;
    const height = oldShape.length;
    const width = oldShape[0].length;

    const rotated = direction === "counterclockwise"
        ? Array.from(
            { length: width },
            (_, col) => Array.from(
                { length: height },
                (_, row) => oldShape[row][width - 1 - col],
            ),
        )
        : Array.from(
            { length: width },
            (_, col) => Array.from(
                { length: height },
                (_, row) => oldShape[height - 1 - row][col],
            ),
        );

    const originalRow = piece.row;
    const originalCol = piece.col;
    piece.shape = rotated;

    // Try the rotation in place, then small horizontal offsets near walls.
    for (const colOffset of [0, -1, 1, -2, 2]) {
        if (canPlacePiece(board, piece, originalRow, originalCol + colOffset)) {
            piece.col = originalCol + colOffset;
            return true;
        }
    }

    piece.shape = oldShape;
    piece.row = originalRow;
    piece.col = originalCol;
    return false;
}

export function lockPiece(board, piece) {
    if (!canPlacePiece(board, piece)) {
        return false;
    }

    for (let pieceRow = 0; pieceRow < piece.shape.length; pieceRow++) {
        for (let pieceCol = 0; pieceCol < piece.shape[pieceRow].length; pieceCol++) {
            const cell = piece.shape[pieceRow][pieceCol];
            if (cell !== 0) {
                board[piece.row + pieceRow][piece.col + pieceCol] = cell;
            }
        }
    }

    return true;
}

export function clearCompletedLines(board) {
    const remainingRows = board.filter(
        (row) => !row.every((cell) => cell !== 0),
    );
    const linesCleared = board.length - remainingRows.length;

    while (remainingRows.length < board.length) {
        remainingRows.unshift(Array(board[0].length).fill(0));
    }

    board.splice(0, board.length, ...remainingRows);
    return linesCleared;
}

export function hardDrop(board, piece) {
    while (movePiece(board, piece, 1, 0)) {
        // Move until the next row would collide.
    }

    return lockPiece(board, piece);
}

export function getBoardForAPI(board) {
    if (
        !Array.isArray(board)
        || board.some(
            (row) => !Array.isArray(row)
                || row.length !== BOARD_COLS
                || row.some((cell) => !Number.isInteger(cell) || cell < 0 || cell > 8),
        )
    ) {
        throw new TypeError("Board must contain rows of 10 integer cells encoded 0–8.");
    }

    // The API stores rows as 10-character strings, top-to-bottom.
    return board.map((row) => row.join(""));
}

export function getBoardFromAPI(encodedBoard, rows = BOARD_ROWS) {
    if (!Array.isArray(encodedBoard)) {
        throw new TypeError("Saved board must be an array of strings.");
    }

    const board = createEmptyBoard(rows);

    encodedBoard.slice(-rows).forEach((row, index) => {
        if (typeof row !== "string" || !/^[0-8]{10}$/.test(row)) {
            throw new TypeError(`Saved board row ${index} is invalid.`);
        }

        board[rows - Math.min(encodedBoard.length, rows) + index] =
            [...row].map(Number);
    });

    return board;
}

export function getScoreForLines(linesCleared) {
    const scores = [0, 100, 300, 500, 800];
    return scores[linesCleared] ?? 0;
}