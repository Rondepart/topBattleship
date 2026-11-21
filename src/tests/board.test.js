import { GameBoard } from "../scripts/board.js"

describe("game board", () => {
  let board;

  beforeEach(() => {
    board = new GameBoard();
  });

  test("detects a non-existing ship type", () => {
    expect(() => board.placeShip("boat", [[0, 0]])).toThrow("This ship does not exist");
  });

  test("detects ship placement & prevent placing ship in occupied coordinates", () => {
    board.placeShip("destroyer", [[0, 1], [0, 2]]);
    expect(() => board.placeShip("submarine", [[0, 1], [0, 2], [0, 3]])).toThrow("Tile is occupied");
  });

  test("detects a missed shot", () => {
    board.placeShip("destroyer", [[5, 5], [5, 6]]);
    expect(board.receiveAttack([3, 2])).toEqual({ result: "miss"});
  });

  test("detects a ship hit", () => {
    board.placeShip("cruiser", [[3, 7], [4, 7], [5, 7]]);
    board.receiveAttack([4, 7]);
    expect(board.receiveAttack([3, 7])).toEqual({ result: "hit", ship: "cruiser"});
  });

  test("detects a sunked ship", () => {
    board.placeShip("submarine", [[7, 9], [8, 9], [9, 9]]);
    board.receiveAttack([7, 9]);
    board.receiveAttack([8, 9]);
    expect(board.receiveAttack([9, 9])).toEqual({ result: "sunk", ship: "submarine"});
  });
})