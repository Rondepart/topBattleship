import * as Player from "./player.js";
import * as UI from "./battleshipUI.js";

let player1;
let player2;
let activePlayer = null;
let unplacedShip = { 
  ship: null,
  orientation: "horizontal"
}

function playComputer() {
  player1 = new Player.RealPlayer();
  player2 = new Player.ComputerPlayer();
  activePlayer = player1;
  UI.renderBoardCell(UI.setupBoard);
  UI.showSection("setup");
  setupGame(activePlayer);
}

function setupGame(activePlayer) {
  UI.renderUnplacedShips(UI.unplacedShips, activePlayer.board.getUnplacedShips());
}

function startGame() {
  // render board cells for both player boards
  UI.renderBoardCell(UI.player1Board);
  UI.renderBoardCell(UI.player2Board);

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
    // player1.board.placeShip(ship, startCoordinates, orientation);
    player2.board.placeShip(ship, startCoordinates, orientation);
  }

  UI.renderBoardShips(UI.player1Board, activePlayer.board.getShipPlacements());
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

  player1.endTurn();
  player2.startTurn();
  computerTurn(player2, player1); 
}

function computerTurn(computerPlayer, player) {
  if(!computerPlayer.turn) return;
  
  const [x, y] = computerPlayer.generateAttack(player);
  const { result } = computerPlayer.attack(player, [x, y]);
  
  UI.colorBoardCell(UI.player1Board, [x, y], result);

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
  playComputer();
}

function quitGame() {
  UI.closeGameEndUI();
  UI.showSection("start");
}

function dragShip(e) {
  unplacedShip.ship = e.target.dataset.shipType;
}

UI.setupBoard.addEventListener("dragover", (e) =>{
  if(unplacedShip.ship === null) return;
  if(!e.target.classList.contains("cell")) return;
  e.preventDefault();
  const x = Number(e.target.dataset.x);
  const y = Number(e.target.dataset.y);
  
  UI.clearShipPlacement(UI.setupBoard);
  const shipCoordinates = activePlayer.board.getValidCoordinates(unplacedShip.ship, [x, y], unplacedShip.orientation);
  if(shipCoordinates === null) return;
  UI.highlightShipPlacement(UI.setupBoard, shipCoordinates);
});

UI.setupBoard.addEventListener("drop", (e) => {
  e.preventDefault();
  const x = Number(e.target.dataset.x);
  const y = Number(e.target.dataset.y);
  if(!activePlayer.board.isValidCoordinates(unplacedShip.ship, [x, y], unplacedShip.orientation)) return;

  activePlayer.board.placeShip(unplacedShip.ship, [x, y], unplacedShip.orientation);
  UI.clearShipPlacement(UI.setupBoard);
  UI.renderUnplacedShips(UI.unplacedShips, activePlayer.board.getUnplacedShips());
  UI.renderBoardShips(UI.setupBoard, activePlayer.board.getShipPlacements());
});

UI.setupBoard.addEventListener("dragstart", (e) => { dragShip(e) });
UI.setupBoard.addEventListener("dragend", () => { unplacedShip.ship = null });
UI.setupBoard.addEventListener("dragleave", ()=> { UI.clearShipPlacement(UI.setupBoard) });
UI.unplacedShips.addEventListener("dragstart", (e) => { dragShip(e) });
UI.unplacedShips.addEventListener("dragend", () => { unplacedShip.ship = null });

UI.player2Board.addEventListener("click", (e) => { playerTurn(e, player1, player2) });
UI.restartGame.addEventListener("click", () => { resetGame() });
UI.quitGame.addEventListener("click", () => { quitGame() });
UI.playComputerBtn.addEventListener("click", () => { playComputer() });
UI.setupStartBtn.addEventListener("click", () => { 
  UI.showSection("game");
  startGame();
});