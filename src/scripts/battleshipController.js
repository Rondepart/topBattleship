import * as Player from "./player.js";
import * as UI from "./battleshipUI.js"

// render board cells for both player boards
UI.renderBoardCell(UI.playerBoard);
UI.renderBoardCell(UI.enemyBoard);

// init players 
const player = new Player.RealPlayer();
const enemy = new Player.ComputerPlayer();

// predetermined ship placements
const ships = {
  carrier:    [[2, 7], [3, 7], [4, 7], [5, 7], [6, 7]],
  battleship: [[9, 1], [9, 2], [9, 3], [9, 4]],
  cruiser:    [[0, 5], [0, 6], [0, 7]],
  submarine:  [[4, 2], [5, 2], [6, 2]],
  destroyer:  [[0, 9], [1, 9]],
}

// use predetermined ship placements
for(const [ship, coordinates] of Object.entries(ships)) {
  player.board.placeShip(ship, coordinates);
  enemy.board.placeShip(ship, coordinates);
}

UI.renderBoardShips(UI.playerBoard, Object.values(ships));