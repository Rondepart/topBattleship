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
    const attackInfo = enemy.board.receiveAttack(coordinates);

    if(this.isComputer()) {
      this.updateAdjacentCells(coordinates, enemy, attackInfo.result);
    }

    return attackInfo;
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
    this.adjacentCells = {
      ax: [],
      ay: [],
    }
    this.recentHit = null;
  }

  isComputer() {
    return true;
  }
  
  generateAttack(enemy) {
    let cell;
    do {
      const adjacentArr = this.getAdjacentCoordinates();
      cell = adjacentArr !== null ? adjacentArr.shift() : this.getRandomCell();
    } while(enemy.board.isAlreadyAttacked(cell));

    return cell;
  }

  getAdjacentCoordinates() {
    const { ax, ay } = this.adjacentCells;
  
    // target lock, keep shifting same axis  
    if(this.recentHit !== null && this.adjacentCells[this.recentHit].length > 0) {
      return this.adjacentCells[this.recentHit];
    }

    // return null if both arr are empty
    if(ax.length === 0 && ay.length === 0) {
      this.recentHit = null;
      return null;
    }
    
    // return cells if arr is not empty
    if(ax.length > 0 && ay.length > 0) {
      this.recentHit = Math.floor(Math.random() * 2) === 0 ? "ax" : "ay";
    } else {
      this.recentHit = ax.length > 0 ? "ax" : "ay";
    }

    return this.adjacentCells[this.recentHit];
  }

  getRandomCell() {
    const x = Math.floor(Math.random() * this.board.size);
    const y = Math.floor(Math.random() * this.board.size);

    return [x, y];
  }

  storeAdjacentCells(cell) {
    const offsets = [
      { axis:"ax", offset: [1, 0]}, 
      { axis:"ax", offset: [-1, 0]},
      { axis:"ay", offset: [0, 1]},
      { axis:"ay", offset: [0, -1]},   
    ];

    for(const { axis, offset: [ox, oy] } of offsets) {
      if(axis !== this.recentHit && this.recentHit !== null) continue;

      const adjacent = axis === "ax" ? [cell[0] + ox, cell[1]] : [cell[0], cell[1] + oy];

      if(this.board.onBoard([adjacent])) this.adjacentCells[axis].push(adjacent);
    }

  }

  resetTargeting() {
    this.recentHit = null;
    const { ax, ay } = this.adjacentCells;
    ax.length = 0;
    ay.length = 0;
  }

  updateAdjacentCells(cell, enemy, result) {
    switch (result) {
      case "hit": {
        this.storeAdjacentCells(cell);
        break;
      }
      case "sunk": {
        this.resetTargeting();
        for(const hitCell of enemy.board.getUnsunkHitCoordinates()) {
          this.storeAdjacentCells(hitCell);
        }

        break;
      }
    }
  }

}