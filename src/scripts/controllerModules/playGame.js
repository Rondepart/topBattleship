import * as UI from "../battleshipUI.js"

const turnDelay = (ms) => new Promise(resolve => setTimeout(resolve, ms));
let currentPlayer = null;
let inactivePlayer = null;
let isResolvingTurn = false;
let gameToken = 0;

export function startGame(p1 , p2) {
  currentPlayer = p1;
  inactivePlayer = p2;
  resetGameStatus();
  UI.renderBoardCell(UI.gameBoard);

  // player 1 takes first turn
  UI.showGameBannerText(currentPlayer.name);
  UI.renderGameBoard(UI.gameBoard, inactivePlayer.board);
  UI.showSection("game");
  currentPlayer.startTurn();
}

function showTargetBoard(showShips = false) {
  UI.showGameBannerText(currentPlayer.name);
  UI.renderGameBoard(UI.gameBoard, inactivePlayer.board, showShips);
}

function gameOver() { 
  UI.showGameEndUI(currentPlayer.name);
  currentPlayer.endTurn();
  inactivePlayer.endTurn();
}

export function resetGameStatus() {
  gameToken++;
  isResolvingTurn = false;
}

// Delay to show player board BEFORE its attacked
async function computerTurn() {
  const token = gameToken;
  await turnDelay(550);
  if(token !== gameToken) return;
  
  const [x, y] = currentPlayer.generateAttack(inactivePlayer);
  takeTurn([x, y]);
}

function takeTurn(target) {
  const showShips = currentPlayer.isComputer();
  const { result } = currentPlayer.attack(inactivePlayer, target);

  if(result === "attacked") return;
  isResolvingTurn = true;

  // reload board to show updated attack
  showTargetBoard(showShips);
  
  if(currentPlayer.wonAgainst(inactivePlayer)) {
    gameOver();
    return 
  }

  switchTurn();
}

// Delay to show attacked cell
async function switchTurn() {
  const token = gameToken;
  await turnDelay(150);
  if(token !== gameToken) return; 
  //swap turns
  currentPlayer.endTurn();
  inactivePlayer.startTurn();
  
  // swap player status
  [currentPlayer, inactivePlayer] = [inactivePlayer, currentPlayer];

  const isComputer = currentPlayer.isComputer();
  showTargetBoard(isComputer);

  // set resolving to true until real player takes turn
  if(isComputer) {
    computerTurn()
  } else {
    isResolvingTurn = false;
  }
}

// listeners
export function initPlayListeners() {
  UI.gameBoard.addEventListener("click", (e) => { playerTurn(e) });
}

function playerTurn(e) {
  if(!e.target.classList.contains("cell")) return;
  if(isResolvingTurn) return;

  // get clicked cooridinates of clicked cell
  const x = Number(e.target.dataset.x);
  const y = Number(e.target.dataset.y);
  
  takeTurn([x, y]);
}
