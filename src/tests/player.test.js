import { RealPlayer, ComputerPlayer } from "../scripts/player.js"

describe("Player", () => {
  let player;
  let computer;

  beforeEach(() => {
    player = new RealPlayer();
    computer = new ComputerPlayer();
  });

  test("Each player has their own gameboard", () => {
    player.board.receiveAttack([0, 2])
    expect(computer.board.attacksReceived).toEqual([]);
  });

  test("startTurn gives the player the turn", () => {
    player.startTurn();
    expect(player.turn).toBe(true);
  });

  test("endTurn ends turn properly", () => {
    player.startTurn();
    player.endTurn();
    expect(player.turn).toBe(false);
  });

  test("RealPlayer defaults to 'Player'", () => {
    expect(player.name).toBe("Player");
  });

  test("ComputerPlayer defaults to 'Computer'", () => {
    expect(computer.name).toBe("Computer");
  });

  describe("ComputerPlayer", () => {

    describe("generateAttack()", () => {
      test("returns a coordinate pair inside the board", () => {
        const [x, y] = computer.generateAttack(player);

        expect(Number.isInteger(x)).toBe(true);
        expect(Number.isInteger(y)).toBe(true);
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThan(10);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThan(10);
      });

      test("only picks a target and does not attack by itself", () => {
        computer.generateAttack(player);
        expect(player.board.attacksReceived).toEqual([]);
      });

      test("never repeats an attack across a full board", () => {
        for (let i = 0; i < 100; i++) {
          const coordinates = computer.generateAttack(player);
          computer.attack(player, coordinates);
        }
        const unique = new Set(
          player.board.attacksReceived.map(({ coordinates }) => coordinates.join(","))
        );
        expect(unique.size).toBe(100);
      });
    });

    describe("getAdjacentCoordinates()", () => {
      test("taget locks an axis while its queue has cells", () => {
        computer.recentHit = "ax";
        computer.adjacentCells.ax = [[6, 5]];
        computer.adjacentCells.ay = [[5, 4]];

        expect(computer.getAdjacentCoordinates()).toBe(computer.adjacentCells.ax);
      });

      test("switches axis when the locked queue is empty", () => {
        computer.recentHit = "ax";
        computer.adjacentCells.ay = [[5, 4]];

        expect(computer.getAdjacentCoordinates()).toBe(computer.adjacentCells.ay);
        expect(computer.recentHit).toBe("ay");
      });

      test("uses the only queue that has cells", () => {
        computer.adjacentCells.ax = [[1, 5]];

        expect(computer.getAdjacentCoordinates()).toBe(computer.adjacentCells.ax);
        expect(computer.recentHit).toBe("ax");
      });

      test("returns null and clears the lock when both queues are empty", () => {
        computer.recentHit = "ax";

        expect(computer.getAdjacentCoordinates()).toBeNull();
        expect(computer.recentHit).toBeNull();
      });
    });

    describe("storeAdjacentCells()", () => {
      test("getAdjacentCells return adjacent cells and ignores out of bounds cells", () => {
        computer.storeAdjacentCells([9, 9]);

        expect(computer.adjacentCells).toEqual({
          ax: [[8, 9]],
          ay: [[9, 8]],
        });
      });
    });

    describe("updateAdjacentCells()", () => {
      test("a hit queues the adjacent cells", () => {
        computer.updateAdjacentCells([5, 5], player, "hit",);

        expect(computer.adjacentCells.ax).toHaveLength(2);
        expect(computer.adjacentCells.ay).toHaveLength(2);
      });

      test("a sunk ship clears the queues and the lock", () => {
        computer.recentHit = "ax";
        computer.adjacentCells.ax = [[6, 5]];
        computer.adjacentCells.ay = [[5, 4]];
        computer.updateAdjacentCells([5, 5], player, "sunk");

        expect(computer.adjacentCells).toEqual({ ax: [], ay: [] });
        expect(computer.recentHit).toBeNull();
      });

      test("a sunk ship re-queues neighbors of other damaged ships", () => {
        player.board.placeShip("destroyer", [0, 0], "horizontal");
        player.board.placeShip("cruiser", [5, 5], "horizontal");

        player.board.receiveAttack([5, 5]);
        player.board.receiveAttack([0, 0]);
        player.board.receiveAttack([1, 0]);

        computer.recentHit = "ax";
        computer.updateAdjacentCells([1, 0], player, "sunk");

        expect(computer.recentHit).toBeNull();
        expect(computer.adjacentCells.ax).toEqual(
          expect.arrayContaining([[4, 5], [6, 5]])
        );
        expect(computer.adjacentCells.ay).toEqual(
          expect.arrayContaining([[5, 4], [5, 6]])
        );
      });
    });

  });
})