import { Ship } from "../scripts/ship.js";

describe("ship", () => {
  test("isSunk() returns false when ship hits < ship length", () => {
    const ship = new Ship(2);
    ship.hit();
    expect(ship.isSunk()).toBe(false);
  });

  test("isSunk() returns true when ship hits === ship length", () => {
    const ship = new Ship(3);
    ship.hit();
    ship.hit();
    ship.hit();
    expect(ship.isSunk()).toBe(true);
  });
})