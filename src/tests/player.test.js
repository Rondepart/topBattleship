import { RealPlayer, ComputerPlayer } from "../scripts/player.js"

describe("Player", () => {
  test("Each player has their own gameboard", () => {
    const player1 = new RealPlayer();
    const player2 = new ComputerPlayer();
    player1.board.receiveAttack([0, 2])
    expect(player2.board.attacksReceived).toEqual([]);
  });
})