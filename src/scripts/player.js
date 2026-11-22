import { GameBoard  } from "./board.js";

class Player {
  constructor() {
    this.board = new GameBoard();
  }
}

export class RealPlayer extends Player {
}

export class ComputerPlayer extends Player {
}