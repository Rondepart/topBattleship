import * as Player from "./player.js";
import * as UI from "./battleshipUI.js";

let player1;
let player2;

function startGame() {
  // render board cells for both player boards
  UI.renderBoardCell(UI.player1Board);
  UI.renderBoardCell(UI.player2Board);

  // init players 
  player1 = new Player.RealPlayer();
  player2 = new Player.ComputerPlayer();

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
    player1.board.placeShip(ship, coordinates);
    player2.board.placeShip(ship, coordinates);
  }

  UI.renderBoardShips(UI.player1Board, Object.values(ships));
  player1.startTurn();

  UI.player2Board.addEventListener("click", (e) => { playerTurn(e, player1, player2)});
}

function playerTurn(e, player1, player2) {
  if(!e.target.classList.contains("cell")) return;
  if(!player1.turn) return;

  const x = Number(e.target.dataset.x);
  const y = Number(e.target.dataset.y);
  const  { result } = player1.attack(player2, [x, y]);

  // attacking already attacked cell wont end turn
  if(result === "attacked") return;
  
  UI.colorBoardCell(UI.player2Board, [x, y], result);
  if(player1.wonAgainst(player2)) {
    // put winning action here
  }

  console.log("P1 attack: ", player2.board.attacksReceived);
  player1.endTurn();
  player2.startTurn();
  computerTurn(player2, player1); 
}

function computerTurn(computerPlayer, player) {
  if(!computerPlayer.turn) return;
  
  const [x, y] = computerPlayer.generateAttack(player);
  const { result } = computerPlayer.attack(player, [x, y]);
  
  UI.colorBoardCell(UI.player1Board, [x, y], result);
  console.log("P2 attack:", player.board.attacksReceived);

  if(computerPlayer.wonAgainst(player)) {
    // put winning action here
  }

  computerPlayer.endTurn();
  player.startTurn();
}

startGame();