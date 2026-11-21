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

  test("records received attacks", () => {
    board.placeShip("destroyer", [[6, 7], [7, 7]]);
    board.receiveAttack([5, 7]);
    board.receiveAttack([6, 7]);
    expect(board.attacksReceived).toEqual([
      { coordinates: [5, 7], result: "miss" }, 
      { coordinates: [6, 7], result: "hit" }
    ]);
  });

  test("detects an already attacked tile", () => {
    board.placeShip("destroyer", [[6, 6], [6, 7]]);
    board.receiveAttack([6, 7]);
    expect(board.receiveAttack([6, 7])).toEqual({ result: "attacked" });
  });

  test("doesnt record a repeated attack", () => {
    board.placeShip("destroyer", [[6, 6], [6, 7]]);
    board.receiveAttack([6, 6]);
    board.receiveAttack([6, 7]);
    board.receiveAttack([6, 7]);
    expect(board.attacksReceived).toEqual([
      { coordinates:[6, 6], result: "hit" },
      { coordinates:[6, 7], result: "hit" }
    ]);
  });

  test("detects all ships are sunk", () => {
    const ships = {
      carrier:    [[2, 7], [3, 7], [4, 7], [5, 7], [6, 7]],
      battleship: [[9, 1], [9, 2], [9, 3], [9, 4]],
      cruiser:    [[0, 5], [0, 6], [0, 7]],
      submarine:  [[4, 2], [5, 2], [6, 2]],
      destroyer:  [[0, 9], [1, 9]],
    };
    
    for(const [ship, coordinates]  of Object.entries(ships)) {
      board.placeShip(ship, coordinates);
    }

    for(const coordinatesList of Object.values(ships)) {
      for(const coordinates of coordinatesList) {
        board.receiveAttack(coordinates);        
      }
    }
    expect(board.allShipSunk()).toBe(true);
  });

    test("detects if some ships are afloat", () => {
    const ships = {
      carrier:    [[2, 7], [3, 7], [4, 7], [5, 7], [6, 7]],
      battleship: [[9, 1], [9, 2], [9, 3], [9, 4]],
      cruiser:    [[0, 5], [0, 6], [0, 7]],
      submarine:  [[4, 2], [5, 2], [6, 2]],
      destroyer:  [[0, 9], [1, 9]],
    };
    
    for(const [ship, coordinates]  of Object.entries(ships)) {
      board.placeShip(ship, coordinates);
    }

    board.receiveAttack([0, 9]);
    board.receiveAttack([1, 9]); 

    expect(board.allShipSunk()).toBe(false);
  });
})