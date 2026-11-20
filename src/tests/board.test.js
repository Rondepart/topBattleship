import { GameBoard } from "../scripts/board.js"

describe("game board", () => {
  test("detects a non-existing ship type", () => {
    const board = new GameBoard();
    expect(() => board.placeShip("boat", [[0, 0]])).toThrow("This ship does not exist");
  });

  test("detects ship placement & prevent placing ship in occupied coordinates", () => {
    const board = new GameBoard();
    board.placeShip("destroyer", [[0, 1], [0, 2]]);
    expect(() => board.placeShip("submarine", [[0, 1], [0, 2], [0, 3]])).toThrow("Tile is occupied");
  });
})