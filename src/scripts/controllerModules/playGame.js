import * as UI from "../battleshipUI.js"

let player1 = null;
let player2 = null;

export function startGame(p1 , p2) {
  player1 = p1;
  player2 = p2;
  // render board cells for both player boards
  UI.renderBoardCell(UI.player1Board);
  UI.renderBoardCell(UI.player2Board);

  player2.board.placeShipsRandomly();
  
  UI.renderBoardShips(UI.player1Board, player1.board.getShipPlacements());
  UI.showSection("game");
  player1.startTurn();
}

function getCellsToColor(player, ship, coordinates, result) {
  const fleet = player.board.getShipPlacements();
  return result === "sunk" ? fleet[ship] : [coordinates];
}

function computerTurn(player, computerPlayer) {
  if(!computerPlayer.turn) return;
  
  const [x, y] = computerPlayer.generateAttack(player);
  const { result, ship } = computerPlayer.attack(player, [x, y]);

  const colorCell = getCellsToColor(player, ship, [x, y], result);
  UI.colorBoardCell(UI.player1Board, colorCell, result);
  if(computerPlayer.wonAgainst(player)) {
    gameOver("Computer player");
    return;
  }
  
  computerPlayer.endTurn();
  player.startTurn();
}

function gameOver(winnerText) { 
  UI.showGameEndUI();
  UI.gameEndText.textContent = `${winnerText} wins`;
  player1.endTurn();
  player2.endTurn();
}

export function initPlayListeners() {
  UI.player2Board.addEventListener("click", (e) => { playerTurn(e) });
}

function playerTurn(e) {
  if(!e.target.classList.contains("cell")) return;
  if(!player1.turn) return;

  // get clicked cooridinates of clicked cell
  const x = Number(e.target.dataset.x);
  const y = Number(e.target.dataset.y);
  const target = [x, y];
  const  { result, ship } = player1.attack(player2, target);
  // attacking already attacked cell wont end turn
  if(result === "attacked") return;

  const colorCell = getCellsToColor(player2, ship, target, result);

  UI.colorBoardCell(UI.player2Board, colorCell, result);
  if(player1.wonAgainst(player2)) {
    gameOver("Player 1");
    return;
  }

  player1.endTurn();
  player2.startTurn();
  computerTurn(player1, player2); 
}
