import { GameBoard } from "../scripts/board.js"

describe("game board", () => {
  let board;

  beforeEach(() => {
    board = new GameBoard();
  });

  test("detects a non-existing ship type", () => {
    expect(() => board.placeShip("boat", [0, 0])).toThrow();
  });

  test("detects ship placement & prevent placing ship in occupied coordinates", () => {
    board.placeShip("destroyer", [0, 1], "horizontal");
    expect(() => board.placeShip("submarine", [0, 1], "horizontal")).toThrow();
  });

  test("returns all cells and valid status for a placement on an empty board", () => {
    expect(board.getPlacementPreview("destroyer", [0, 0], "horizontal")).toEqual({
      status: "valid",
      coordinates: [[0, 0], [1, 0]],
    });
  });

  test("returns null for malformed input", () => {
    expect(board.getPlacementPreview("raft", [0, 0], "horizontal")).toBeNull();
    expect(board.getPlacementPreview("carrier", [0], "horizontal")).toBeNull();
    expect(board.getPlacementPreview("carrier", [0, 0], "diagonal")).toBeNull();
    expect(board.getPlacementPreview("carrier", [0, 0], 5)).toBeNull();
  });

  test("detects a missed shot", () => {
    board.placeShip("destroyer", [5, 5]);
    expect(board.receiveAttack([3, 2])).toEqual({ result: "miss", ship: null});
  });

  test("detects a ship hit", () => {
    board.placeShip("cruiser", [3, 7]);
    board.receiveAttack([4, 7]);
    expect(board.receiveAttack([3, 7])).toEqual({ result: "hit", ship: "cruiser"});
  });

  test("detects a sunked ship", () => {
    board.placeShip("submarine", [7, 9]);
    board.receiveAttack([7, 9]);
    board.receiveAttack([8, 9]);
    expect(board.receiveAttack([9, 9])).toEqual({ result: "sunk", ship: "submarine"});
  });

  test("records received attacks", () => {
    board.placeShip("destroyer", [6, 7]);
    board.receiveAttack([5, 7]);
    board.receiveAttack([6, 7]);
    expect(board.attacksReceived).toEqual([
      { coordinates: [5, 7], result: "miss" }, 
      { coordinates: [6, 7], result: "hit" }
    ]);
  });

  test("detects an already attacked tile", () => {
    board.placeShip("destroyer", [6, 6], "vertical");
    board.receiveAttack([6, 7]);
    expect(board.receiveAttack([6, 7])).toEqual({ result: "attacked", ship: null });
  });

  test("doesnt record a repeated attack", () => {
    board.placeShip("destroyer", [6, 6], "vertical");
    board.receiveAttack([6, 6]);
    board.receiveAttack([6, 7]);
    board.receiveAttack([6, 7]);
    expect(board.attacksReceived).toEqual([
      { coordinates:[6, 6], result: "hit" },
      { coordinates:[6, 7], result: "sunk" }
    ]);
  });

  test("detects all ships are sunk", () => {
    const ships = {
      carrier:    { coordinates: [2, 7], orientation: "horizontal"},
      battleship: { coordinates: [9, 1], orientation: "vertical"},
      cruiser:    { coordinates: [0, 5], orientation: "vertical"},
      submarine:  { coordinates: [4, 2], orientation: "horizontal"},
      destroyer:  { coordinates: [0, 9], orientation: "horizontal"},
    };
    
    for(const [ship, { coordinates, orientation }]  of Object.entries(ships)) {
      board.placeShip(ship, coordinates, orientation);
    }

    for(const { coordinates } of Object.values(board.ships)) {
      for(const cell of coordinates) {
        board.receiveAttack(cell);        
      }
    }
    expect(board.allShipSunk()).toBe(true);
  });

  test("detects if some ships are afloat", () => {
    const ships = {
      carrier:    { coordinates: [2, 7], orientation: "horizontal"},
      battleship: { coordinates: [9, 1], orientation: "vertical"},
      cruiser:    { coordinates: [0, 5], orientation: "vertical"},
      submarine:  { coordinates: [4, 2], orientation: "horizontal"},
      destroyer:  { coordinates: [0, 9], orientation: "horizontal"},
    };
    
    for(const [ship, { coordinates, orientation }]  of Object.entries(ships)) {
      board.placeShip(ship, coordinates, orientation);
    }

    board.receiveAttack([0, 9]);
    board.receiveAttack([1, 9]); 

    expect(board.allShipSunk()).toBe(false);
  });

  test("allows re-placing a ship over its own previous tiles", () => {
    board.placeShip("carrier", [2, 7], "horizontal");
    board.placeShip("carrier", [3, 7], "horizontal");

    expect(board.ships.carrier.coordinates).toEqual([
      [3, 7], [4, 7], [5, 7], [6, 7], [7, 7],
    ]);
  });

  test("keeps the old position when a re-placement is invalid", () => {
    board.placeShip("carrier", [2, 7], "horizontal");

    expect(() => board.placeShip("carrier", [8, 7], "horizontal")).toThrow();
    expect(board.ships.carrier.coordinates).toEqual([
      [2, 7], [3, 7], [4, 7], [5, 7], [6, 7],
    ]);
  });

  test("accepts orientation regardless of casing", () => {
    board.placeShip("destroyer", [2, 3], "Horizontal");
    expect(board.ships.destroyer.coordinates).toEqual([[2, 3], [3, 3]]);
  });

  test("rejects an invalid orientation without crashing", () => {
    expect(board.isValidCoordinates("destroyer", [2, 3], "diagonal")).toBe(false);
  });
  
  test("returns coordinates under the name of a placed ship", () => {
    const board = new GameBoard();
    board.placeShip("destroyer", [0, 0], "vertical");

    const placements = board.getShipPlacements();

    expect(placements.destroyer).toEqual([[0, 0], [0, 1]]);
    expect(placements.carrier).toEqual([]);
  });
  
  test("returns an empty list when nothing is sunk", () => {
    board.receiveAttack([0, 0]);
    expect(board.getSunkCoordinates()).toEqual([]);
  });

  test("returns every cell of a sunk ship", () => {
    board.placeShip("destroyer", [0, 0], "horizontal");
    board.receiveAttack([0, 0]);
    board.receiveAttack([1, 0]);
    expect(board.getSunkCoordinates()).toEqual([[0, 0], [1, 0]]);
  });

  test("returns unplaced ships", () => {
    const ships = {
      battleship: { startCoordinates: [9, 1], orientation: "vertical"},
      cruiser:    { startCoordinates: [0, 5], orientation: "vertical"},
      submarine:  { startCoordinates: [5,6], orientation: "horizontal"},
    };
    
    for(const [ship, { startCoordinates, orientation }]  of Object.entries(ships)) {
      board.placeShip(ship, startCoordinates, orientation);
    }

    expect(board.getUnplacedShips()).toEqual([
      {
       shipType: "carrier", 
       shipLength: 5 
      }, 
      { 
        shipType: "destroyer", 
        shipLength: 2
      }
    ]);
  });
})