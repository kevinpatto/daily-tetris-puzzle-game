/* entirely generated from GPT-6 Luna, TODO: review */

import {fetchAttempt, saveAttempt} from "./tetrisAPICalls.js";
import {createGameUI, renderBoard, renderMessage, renderStats} from "./tetrisRender.js";
import {
    BOARD_COLS,
    BOARD_ROWS,
    clearCompletedLines,
    createEmptyBoard,
    fillSequenceArray,
    fillStarterBoard,
    getBoardForAPI,
    getBoardFromAPI,
    getNextPiece,
    getScoreForLines,
    lockPiece,
    movePiece,
    rotatePiece,
} from "./tetrisLogic.js";

const gameContainer = document.querySelector("#game-container");
const gameElement = document.querySelector("#tetris-game");
const gameInfoElement = document.querySelector("#game-info");

const GRAVITY_MS = 700;

if (gameContainer && gameElement && gameInfoElement) {
    initializeGame().catch((error) => {
        console.error("Unable to initialize the Tetris game:", error);
        gameContainer.textContent = error.message || "Unable to load the game.";
    });
}

async function initializeGame() {
    const gameInfo = JSON.parse(gameInfoElement.textContent);
    const puzzleDate = gameElement.dataset.date;

    if (!puzzleDate) {
        throw new Error("Puzzle date is missing from #tetris-game.");
    }

    const sequence = fillSequenceArray(gameInfo);
    const ui = createGameUI(gameContainer, BOARD_ROWS, BOARD_COLS);

    let board = createEmptyBoard();
    fillStarterBoard(board, gameInfo);

    let score = 0;
    let linesCleared = 0;
    let sequenceCount = 0;
    let activePiece = null;
    let gameOver = false;
    let gravityTimer = null;

    renderMessage(ui.message, "Loading attempt…");

    try {
        const attempt = await fetchAttempt(puzzleDate);

        if (attempt?.completed) {
            score = attempt.score ?? 0;
            linesCleared = attempt.lines_cleared ?? 0;
            sequenceCount = attempt.sequence_count ?? 0;

            if (Array.isArray(attempt.current_board)) {
                board = getBoardFromAPI(attempt.current_board, BOARD_ROWS);
            }

            renderAll();
            finishGame("Puzzle already completed.");
            return;
        }

        if (attempt) {
            score = attempt.score ?? 0;
            linesCleared = attempt.lines_cleared ?? 0;
            sequenceCount = attempt.sequence_count ?? 0;

            if (Array.isArray(attempt.current_board)) {
                board = getBoardFromAPI(attempt.current_board, BOARD_ROWS);
            }
        }
    } catch (error) {
        // A failed GET should not silently start a fresh game: that could overwrite
        // the user's saved progress. Show the error and let them reload or retry.
        renderMessage(ui.message, `Could not load your attempt: ${error.message}`);
        throw error;
    }

    if (sequenceCount >= sequence.length) {
        await saveProgress(true);
        finishGame("Puzzle complete.");
        return;
    }

    renderMessage(ui.message);
    spawnNextPiece();

    if (!activePiece && !gameOver) {
        await endGame("Game over.");
        return;
    }``

    renderAll();
    startGravity();

    document.addEventListener("keydown", handleKeydown);
    window.addEventListener("pagehide", handlePageHide);

    function spawnNextPiece() {
        const next = getNextPiece(sequence, sequenceCount);

        if (!next) {
            activePiece = null;
            return false;
        }

        activePiece = next.piece;
        sequenceCount = next.sequenceCount;

        if (!canSpawn(activePiece)) {
            activePiece = null;
            return false;
        }

        return true;
    }

    function canSpawn(piece) {
        // The piece's initial row is 0. This checks for a blocked spawn position.
        return board.every((row) => row.length === BOARD_COLS)
            && piece.shape.every((pieceRow, rowIndex) =>
                pieceRow.every((cell, colIndex) => {
                    if (cell === 0) {
                        return true;
                    }

                    const boardRow = piece.row + rowIndex;
                    const boardCol = piece.col + colIndex;

                    return boardRow >= 0
                        && boardRow < board.length
                        && boardCol >= 0
                        && boardCol < BOARD_COLS
                        && board[boardRow][boardCol] === 0;
                }),
            );
    }

    function renderAll() {
        renderBoard(ui.cells, board, activePiece);
        renderStats(
            {score, linesCleared, sequenceCount},
            ui,
        );
    }

    function startGravity() {
        window.clearInterval(gravityTimer);
        gravityTimer = window.setInterval(tick, GRAVITY_MS);
    }

    function tick() {
        if (gameOver || !activePiece) {
            return;
        }

        if (!movePiece(board, activePiece, 1, 0)) {
            lockActivePiece();
        } else {
            renderAll();
        }
    }

    async function lockActivePiece() {
        if (!activePiece || !lockPiece(board, activePiece)) {
            activePiece = null;
            await endGame("Game over.");
            return;
        }

        activePiece = null;

        const cleared = clearCompletedLines(board);
        linesCleared += cleared;
        score += getScoreForLines(cleared);

        renderAll();

        // sequenceCount is the number of spawned pieces. Since this piece just
        // locked, it is also the number of pieces consumed.
        if (sequenceCount >= sequence.length) {
            try {
                await saveProgress(true);
                finishGame("Puzzle complete.");
            } catch (error) {
                renderMessage(ui.message, `Could not save completion: ${error.message}`);
                finishGame("Puzzle complete, but saving failed.");
            }
            return;
        }

        // Autosave after every seven locked pieces.
        if (sequenceCount % 7 === 0) {
            try {
                await saveProgress(false);
            } catch (error) {
                renderMessage(ui.message, `Autosave failed: ${error.message}`);
            }
        }

        if (!spawnNextPiece()) {
            await endGame("Game over.");
            return;
        }

        renderAll();
    }

    function handleKeydown(event) {
        if (gameOver || !activePiece) {
            return;
        }

        let handled = true;

        switch (event.key) {
            case "ArrowLeft":
                movePiece(board, activePiece, 0, -1);
                break;
            case "ArrowRight":
                movePiece(board, activePiece, 0, 1);
                break;
            case "ArrowDown":
                if (!movePiece(board, activePiece, 1, 0)) {
                    lockActivePiece();
                }
                break;
            case "ArrowUp":
            case "x":
            case "X":
                rotatePiece(board, activePiece, "clockwise");
                break;
            case "z":
            case "Z":
                rotatePiece(board, activePiece, "counterclockwise");
                break;
            case " ":
                event.preventDefault();
                while (movePiece(board, activePiece, 1, 0)) {
                    // Drop until the piece can no longer move.
                }
                lockActivePiece();
                break;
            default:
                handled = false;
        }

        if (handled) {
            event.preventDefault();
            renderAll();
        }
    }

    async function saveProgress(completed, {keepalive = false} = {}) {
        const lockedPieceCount = activePiece
            ? sequenceCount - 1
            : sequenceCount;

        return saveAttempt(
            puzzleDate,
            {
                current_board: getBoardForAPI(board),
                sequence_count: lockedPieceCount,
                score,
                lines_cleared: linesCleared,
                completed,
            },
            {keepalive},
        );
    }

    function handlePageHide() {
        if (gameOver) {
            return;
        }

        // The active piece is intentionally not included in the saved board.
        // Rewinding the count lets the next page load respawn that same piece.
        void saveProgress(false, {keepalive: true}).catch((error) => {
            console.error("Close-time save failed:", error);
        });
    }

    function finishGame(message) {
        gameOver = true;
        activePiece = null;
        window.clearInterval(gravityTimer);
        document.removeEventListener("keydown", handleKeydown);
        window.removeEventListener("pagehide", handlePageHide);
        renderAll();
        renderMessage(ui.message, message);
    }

    async function endGame(message) {
        try {
            await saveProgress(true);
        } catch (error) {
            console.error("Could not save game-over state:", error);
            renderMessage(ui.message, `${message} Progress could not be saved.`);
        }

        finishGame(message);
    }
}
