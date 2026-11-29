import * as Player from "./player.js";
import * as UI from "./battleshipUI.js";
import * as setup from "./controllerModules/setupGame.js";
import * as play from "./controllerModules/playGame.js";

let player1 = null;
let player2 = null;

function playVsComputer() {
  player1 = new Player.RealPlayer();
  player2 = new Player.ComputerPlayer();
  setup.showSetupScreen(player1);
}

function resetGame() {
  UI.closeGameEndUI();
  playVsComputer();
}

function quitGame() {
  UI.closeGameEndUI();
  UI.showSection("start");
}

function handleSetupStartBtn() {
  play.startGame(player1, player2);
}

setup.initSetupListeners();
play.initPlayListeners();

UI.restartGame.addEventListener("click", resetGame);
UI.quitGame.addEventListener("click", quitGame);
UI.playComputerBtn.addEventListener("click", playVsComputer);
UI.setupStartBtn.addEventListener("click", () => { handleSetupStartBtn(player1, player2) });