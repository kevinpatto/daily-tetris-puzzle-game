const gameElement = document.querySelector("#tetris-game");
const gameInfoElement = document.querySelector("#game-info");

if (gameElement && gameInfoElement) {
    const gameInfo = JSON.parse(gameInfoElement.textContent);
    const board = document.createElement("div");
    board.className = "tetris-board";
    board.setAttribute("role", "grid");
    board.setAttribute("aria-label", "Starting board");

    for (const row of [...gameInfo.starting_board].reverse()) {
        for (const cellValue of row) {
            const cell = document.createElement("div");
            cell.className = cellValue === "1"
                ? "tetris-cell tetris-cell-filled"
                : "tetris-cell";
            cell.setAttribute("role", "gridcell");
            board.append(cell);
        }
    }

    gameElement.replaceChildren(board);
}