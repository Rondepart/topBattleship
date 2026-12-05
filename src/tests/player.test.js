import { RealPlayer, ComputerPlayer } from "../scripts/player.js"

describe("Player", () => {
  test("Each player has their own gameboard", () => {
    const player1 = new RealPlayer();
    const player2 = new ComputerPlayer();
    player1.board.receiveAttack([0, 2])
    expect(player2.board.attacksReceived).toEqual([]);
  });

  test("startTurn gives the player the turn", () => {
    const player = new RealPlayer();
    player.startTurn();
    expect(player.turn).toBe(true);
  });

  test("endTurn ends turn properly", () => {
    const player = new RealPlayer();
    player.startTurn();
    player.endTurn();
    expect(player.turn).toBe(false);
  });

  test("RealPlayer defaults to 'Player'", () => {
    expect(new RealPlayer().name).toBe("Player");
  });

  test("ComputerPlayer defaults to 'Computer'", () => {
    expect(new ComputerPlayer().name).toBe("Computer");
  });

  describe("ComputerPlayer.generateAttack", () => {
    test("returns a coordinate pair inside the board", () => {
      const computer = new ComputerPlayer();
      const player = new RealPlayer();
      const [x, y] = computer.generateAttack(player);

      expect(Number.isInteger(x)).toBe(true);
      expect(Number.isInteger(y)).toBe(true);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(10);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThan(10);
    });

    test("only picks a target and does not attack by itself", () => {
      const computer = new ComputerPlayer();
      const player = new RealPlayer();
      computer.generateAttack(player);
      expect(player.board.attacksReceived).toEqual([]);
    });

    test("never repeats an attack across a full board", () => {
      const computer = new ComputerPlayer();
      const player = new RealPlayer();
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
})