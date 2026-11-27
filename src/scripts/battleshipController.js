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
    carrier:    { startCoordinates: [5, 4], orientation: "vertical" },
    battleship: { startCoordinates: [9, 1], orientation: "vertical" },
    cruiser:    { startCoordinates: [0, 5], orientation: "vertical" },
    submarine:  { startCoordinates: [4, 2], orientation: "horizontal" },
    destroyer:  { startCoordinates: [0, 0], orientation: "vertical" },
  }

  // use predetermined ship placements
  for(const [ship, { startCoordinates, orientation }] of Object.entries(ships)) {
    player1.board.placeShip(ship, startCoordinates, orientation);
    player2.board.placeShip(ship, startCoordinates, orientation);
  }

  UI.renderBoardShips(UI.player1Board, player1.board.getShipsCoordinates());
  player1.startTurn();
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
    gameOver(player1, player2, "Player 1");
    return;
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
    gameOver(computerPlayer, player, "Computer player");
    return;
  }
  
  computerPlayer.endTurn();
  player.startTurn();
}

function gameOver(player1, player2, winnerText) {
  UI.showGameEndUI();
  UI.gameEndText.textContent = `${winnerText} wins`;
  player1.endTurn();
  player2.endTurn();
  return
}

function resetGame() {
  UI.closeGameEndUI();
  startGame();
}

function quitGame() {
  UI.closeGameEndUI();
  UI.showSection("start");
}

function setupBoard() {
  UI.renderBoardCell(UI.setupBoard);
  UI.showSection("setup");
}

UI.player2Board.addEventListener("click", (e) => { playerTurn(e, player1, player2) });
UI.restartGame.addEventListener("click", () => { resetGame() });
UI.quitGame.addEventListener("click", () => { quitGame() });
UI.playComputerBtn.addEventListener("click", () => { setupBoard() });
UI.setupStartBtn.addEventListener("click", () => { 
  UI.showSection("game");
  startGame();
});