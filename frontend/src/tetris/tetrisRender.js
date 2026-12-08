/* entirely generated from GPT-6 Luna, TODO: review */

const CELL_COLORS = {
    0: "empty",
    1: "piece-1",
    2: "piece-2",
    3: "piece-3",
    4: "piece-4",
    5: "piece-5",
    6: "piece-6",
    7: "piece-7",
    8: "unassociated",
};

export function createGameUI(gameElement, rows, cols) {
    if (!(gameElement instanceof HTMLElement)) {
        throw new TypeError("gameElement must be an HTML element.");
    }

    const ui = document.createElement("section");
    ui.className = "tetris-ui";
    ui.setAttribute("aria-label", "Tetris puzzle");

    const status = document.createElement("div");
    status.className = "tetris-status";
    status.setAttribute("aria-live", "polite");

    const score = document.createElement("span");
    score.className = "tetris-score";
    score.textContent = "Score: 0";

    const lines = document.createElement("span");
    lines.className = "tetris-lines";
    lines.textContent = "Lines: 0";

    const pieces = document.createElement("span");
    pieces.className = "tetris-pieces";
    pieces.textContent = "Pieces: 0";

    status.append(score, lines, pieces);

    const boardElement = document.createElement("div");
    boardElement.className = "tetris-board";
    boardElement.setAttribute("role", "grid");
    boardElement.setAttribute("aria-label", "Game board");
    boardElement.style.setProperty("--board-columns", String(cols));

    const cells = [];
    for (let row = 0; row < rows; row++) {
        const cellRow = [];

        for (let col = 0; col < cols; col++) {
            const cell = document.createElement("div");
            cell.className = "tetris-cell";
            cell.setAttribute("role", "gridcell");
            cell.dataset.row = String(row);
            cell.dataset.col = String(col);
            boardElement.append(cell);
            cellRow.push(cell);
        }

        cells.push(cellRow);
    }

    const message = document.createElement("p");
    message.className = "tetris-message";
    message.setAttribute("aria-live", "polite");
    message.hidden = true;

    ui.append(status, boardElement, message);
    gameElement.append(ui);

    return {
        ui,
        boardElement,
        cells,
        score,
        lines,
        pieces,
        message,
    };
}

export function renderBoard(cells, board, activePiece = null) {
    if (cells.length !== board.length) {
        throw new RangeError("Rendered cell grid and board must have the same row count.");
    }

    const displayBoard = board.map((row) => [...row]);

    if (activePiece) {
        for (let pieceRow = 0; pieceRow < activePiece.shape.length; pieceRow++) {
            for (let pieceCol = 0; pieceCol < activePiece.shape[pieceRow].length; pieceCol++) {
                const value = activePiece.shape[pieceRow][pieceCol];
                if (value === 0) {
                    continue;
                }

                const row = activePiece.row + pieceRow;
                const col = activePiece.col + pieceCol;

                if (
                    row >= 0
                    && row < displayBoard.length
                    && col >= 0
                    && col < displayBoard[row].length
                ) {
                    displayBoard[row][col] = value;
                }
            }
        }
    }

    for (let row = 0; row < displayBoard.length; row++) {
        for (let col = 0; col < displayBoard[row].length; col++) {
            const value = displayBoard[row][col];
            const cell = cells[row][col];
            const colorClass = CELL_COLORS[value];

            if (!colorClass) {
                throw new RangeError(`Invalid board cell value: ${value}`);
            }

            cell.className = `tetris-cell ${colorClass}`;
            cell.dataset.value = String(value);
        }
    }
}

export function renderStats(
    { score, linesCleared, sequenceCount },
    { score: scoreElement, lines: linesElement, pieces: piecesElement },
) {
    scoreElement.textContent = `Score: ${score}`;
    linesElement.textContent = `Lines: ${linesCleared}`;
    piecesElement.textContent = `Pieces: ${sequenceCount}`;
}

export function renderMessage(messageElement, text = "") {
    messageElement.textContent = text;
    messageElement.hidden = text.length === 0;
}