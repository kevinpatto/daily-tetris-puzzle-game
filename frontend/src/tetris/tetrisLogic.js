import {Piece} from "./tetrisPiece.js"

export function fillStarterBoard(board, gameInfo) {
    let rowNum = 0;
    for (const row of [gameInfo.starting_board].reverse()) {
        board[length - 1 - rowNum] = row;
        rowNum++;
        if (rowNum >= 15)
            break;
    }
}

export function fillSequenceArray(gameInfo) {
    let sequenceString = gameInfo.piece_sequence.join();
    let sequence = sequenceString.split('').map(function (item) {
        return parseInt(item, 10)
    }).filter(function (value) {
        return !Number.isNaN(value);
    });
    sequence.push(1);
    return sequence;
}