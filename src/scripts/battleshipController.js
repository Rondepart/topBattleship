import * as Player from "./player.js";
import * as UI from "./battleshipUI.js";
import * as setup from "./controllerModules/setupGame.js";
import * as play from "./controllerModules/playGame.js";

const GAME_MODES = {
  singleplayer: "single",
  multiplayer: "multi"
}
let player1 = null;
let player2 = null;
const playerStack = [];
let playedMode = null;

function playSingleplayer() {
  initPlayers(GAME_MODES.singleplayer);
}

function playMultiplayer() {
  initPlayers(GAME_MODES.multiplayer);
}

function initPlayers(mode) {
  playerStack.length = 0;
  playedMode = mode;
  player1 = new Player.RealPlayer("Player 1");
  if(mode === GAME_MODES.singleplayer) {
    player2 = new Player.ComputerPlayer();
  } else if(mode === GAME_MODES.multiplayer) {
    player2 = new Player.RealPlayer("Player 2");
  }

  playerStack.push(player2, player1);
  setup.showSetupScreen(playerStack.pop());
  UI.backBtn.hidden = false;
}

function resetGame() {
  UI.closeGameEndUI();
  initPlayers(playedMode);
}

function quitGame() {
  UI.closeGameEndUI();
  UI.closeBackModal();
  UI.backBtn.hidden = true;
  UI.showSection("start");
  play.resetGameStatus();
}

function handleSetupConfirmBtn() {
  const setupPlayer = playerStack.pop()

  if(setupPlayer!== undefined && setupPlayer.isComputer()) {
    setupPlayer.board.placeShipsRandomly();

  } else if(setupPlayer !== undefined) {
    UI.showPassScreen(`${setupPlayer.name}`);
    setup.showSetupScreen(setupPlayer);
    return;
  }

  play.startGame(player1, player2);
}

setup.initSetupListeners();
play.initPlayListeners();

UI.playSingleplayerBtn.addEventListener("click", playSingleplayer);
UI.playMultiplayerBtn.addEventListener("click", playMultiplayer);
UI.setupConfirmBtn.addEventListener("click", handleSetupConfirmBtn);
UI.passScreenUI.addEventListener("click", UI.closePassScreen);
UI.restartGameBtn.addEventListener("click", resetGame);
UI.quitGameBtn.addEventListener("click", quitGame);
UI.backBtn.addEventListener("click", UI.showBackModal);
UI.backConfirmBtn.addEventListener("click", quitGame);
UI.backCancelBtn.addEventListener("click", UI.closeBackModal);