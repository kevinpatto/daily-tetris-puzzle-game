const shapes = [
    // line block
    [
        [0, 1, 0, 0],
        [0, 1, 0, 0],
        [0, 1, 0, 0],
        [0, 1, 0, 0],
    ],
    // square block
    [
        [2, 2],
        [2, 2],
    ],
    // L block
    [
        [0, 3, 0],
        [0, 3, 0],
        [0, 3, 3],
    ],
    // reverse L block
    [
        [0, 4, 0],
        [0, 4, 0],
        [4, 4, 0],
    ],
    // Z block
    [
        [0, 0, 0],
        [5, 5, 0],
        [0, 5, 5],
    ],
    // reverse Z block
    [
        [0, 0, 0],
        [0, 6, 6],
        [6, 6, 0],
    ],
    // T block
    [
        [0, 0, 0],
        [7, 7, 7],
        [0, 7, 0],
    ],
]

export class Piece {
    constructor(num) {
        this.num = num
        this.shape = shapes[num]
        this.row = 0
        this.col = 3
    }
}