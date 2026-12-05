import { GameBoard  } from "./board.js";

class Player {
  constructor(name) {
    this.board = new GameBoard();
    this.turn = false;
    this.name = name;
  }

  isComputer() {
    return false;
  }

  attack(enemy, coordinates) {
    return enemy.board.receiveAttack(coordinates);
  }

  wonAgainst(enemy) {
    return enemy.board.allShipSunk();
  }

  startTurn() {
    this.turn = true;
  }

  endTurn() {
    this.turn = false;
  }
}

export class RealPlayer extends Player {
  constructor(name = "Player") {
    super(name);
  }
}

export class ComputerPlayer extends Player {
  constructor(name = "Computer") {
    super(name);
  }

  isComputer() {
    return true;
  }
  
  generateAttack(enemy) {
    let x = Math.floor(Math.random() * 10);
    let y= Math.floor(Math.random() * 10);
    
    // reroll if x,y is already attacked
    while(enemy.board.isAlreadyAttacked([x, y])) {
       x = Math.floor(Math.random() * 10);
       y = Math.floor(Math.random() * 10);
    }
    
    return [x, y];
  }
}