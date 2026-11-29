import * as UI from "../battleshipUI.js"

let player1 = null;
let player2 = null;

export function startGame(p1 , p2) {
  player1 = p1;
  player2 = p2;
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

  UI.renderBoardShips(UI.player1Board, player1.board.getShipPlacements());
  UI.showSection("game");
  player1.startTurn();
}

function computerTurn(player, computerPlayer) {
  if(!computerPlayer.turn) return;
  
  const [x, y] = computerPlayer.generateAttack(player);
  const { result } = computerPlayer.attack(player, [x, y]);
  
  UI.colorBoardCell(UI.player1Board, [x, y], result);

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

  const x = Number(e.target.dataset.x);
  const y = Number(e.target.dataset.y);
  const  { result } = player1.attack(player2, [x, y]);

  // attacking already attacked cell wont end turn
  if(result === "attacked") return;
  
  UI.colorBoardCell(UI.player2Board, [x, y], result);
  if(player1.wonAgainst(player2)) {
    gameOver("Player 1");
    return;
  }

  player1.endTurn();
  player2.startTurn();
  computerTurn(player1, player2); 
}
