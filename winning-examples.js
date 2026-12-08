globalThis.MahjongWinningExamples = [
  {
    id: 'chicken',
    groups: [[0, 1, 2], [12, 13, 14], [24, 25, 26], [21, 22, 23], [30, 30]],
    seat: 28,
    prevailing: 27,
    winning: { group: 4, index: 1 },
    fan: 0
  },
  {
    id: 'selfDraw',
    groups: [[1, 2, 3], [9, 10, 11], [13, 14, 15], [22, 23, 24], [32, 32]],
    seat: 28,
    prevailing: 27,
    winning: { group: 4, index: 1 },
    selfDraw: true,
    fan: 1
  },
  {
    id: 'allPungs',
    groups: [[0, 0, 0], [11, 11, 11], [22, 22, 22], [26, 26, 26], [29, 29]],
    seat: 28,
    prevailing: 27,
    winning: { group: 4, index: 1 },
    fan: 3
  },
  {
    id: 'halfFlush',
    groups: [[0, 1, 2], [2, 3, 4], [3, 4, 5], [6, 7, 8], [31, 31]],
    seat: 28,
    prevailing: 27,
    winning: { group: 4, index: 1 },
    fan: 3
  },
  {
    id: 'fullFlush',
    groups: [[9, 10, 11], [11, 12, 13], [12, 13, 14], [15, 16, 17], [17, 17]],
    seat: 28,
    prevailing: 27,
    winning: { group: 4, index: 1 },
    fan: 6
  },
  {
    id: 'sevenPairs',
    groups: [[0, 0], [4, 4], [9, 9], [13, 13], [20, 20], [25, 25], [31, 31]],
    seat: 28,
    prevailing: 27,
    winning: { group: 6, index: 1 },
    fan: 4
  },
  {
    id: 'dragon',
    groups: [[3, 4, 5], [15, 16, 17], [18, 19, 20], [31, 31, 31], [30, 30]],
    seat: 28,
    prevailing: 27,
    winning: { group: 4, index: 1 },
    fan: 1
  },
  {
    id: 'seatWind',
    groups: [[6, 7, 8], [10, 11, 12], [23, 24, 25], [28, 28, 28], [32, 32]],
    seat: 28,
    prevailing: 27,
    winning: { group: 4, index: 1 },
    fan: 1
  },
  {
    id: 'roundWind',
    groups: [[0, 1, 2], [14, 15, 16], [19, 20, 21], [27, 27, 27], [29, 29]],
    seat: 28,
    prevailing: 27,
    winning: { group: 4, index: 1 },
    fan: 1
  },
  {
    id: 'kongDraw',
    groups: [[0, 1, 2], [10, 11, 12], [22, 23, 24], [26, 26, 26, 26], [30, 30]],
    seat: 28,
    prevailing: 27,
    kongGroup: 3,
    winning: { group: 4, index: 1 },
    selfDraw: true,
    fan: 2
  }
];
