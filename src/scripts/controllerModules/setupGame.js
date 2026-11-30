import * as UI from "../battleshipUI.js";

let activePlayer = null;
let dragState = { 
  ship: null,
  orientation: "horizontal"
}

export function showSetupScreen(player) {
  activePlayer = player;
  renderSetup();
  renderSetupShips();
}

function renderSetup() {
  UI.renderBoardCell(UI.setupBoard);
  UI.showSection("setup");
}

function renderSetupShips() {
  UI.renderUnplacedShips(UI.unplacedShips, activePlayer.board.getUnplacedShips());
  UI.renderBoardShips(UI.setupBoard, getShipPlacements());
}

// listeners
export function initSetupListeners() {
  UI.setupOrientationBtn.addEventListener("click", changeOrientation);
  UI.setupRandomizeBtn.addEventListener("click", placeShipsRandomly);
  UI.setupClearBoardBtn.addEventListener("click", clearSetupBoard);
  UI.setupBoard.addEventListener("dragover", (e) =>{ handleDragOver(e) });
  UI.setupBoard.addEventListener("drop", (e) => { handleDrop(e) });
  UI.setupBoard.addEventListener("dragstart", (e) => { dragShip(e) });
  UI.setupBoard.addEventListener("dragend", clearDraggedShip);
  UI.setupBoard.addEventListener("dragleave", ()=> { UI.clearShipPlacement(UI.setupBoard) });
  UI.unplacedShips.addEventListener("dragstart", (e) => { dragShip(e) });
  UI.unplacedShips.addEventListener("dragend", clearDraggedShip);
}

function getShipPlacements() {
  return activePlayer.board.getShipPlacements();
}

function changeOrientation() {
  dragState.orientation = dragState.orientation === "horizontal" ? "vertical" : "horizontal";
  const orientationText = dragState.orientation.charAt(0).toUpperCase() + dragState.orientation.slice(1); 
  UI.setupOrientationBtn.textContent = `Orientation: ${orientationText}`;
}

function placeShipsRandomly() {
  activePlayer.board.placeShipsRandomly();
  renderSetupShips();
}

function clearSetupBoard() {
  activePlayer.board.clearShipCoordinates();
  renderSetupShips();
}

function clearPreview() {
  UI.clearShipPlacement(UI.setupBoard);
}

function getCellCoordinates(e) {
  return [Number(e.target.dataset.x), Number(e.target.dataset.y)];
}

function handleDragOver(e) {
  if (dragState.ship === null) return;
  if (!e.target.classList.contains("cell")) return;
  e.preventDefault();

  clearPreview();
  const coordinates = activePlayer.board.getValidCoordinates(
    dragState.ship,
    getCellCoordinates(e),
    dragState.orientation
  );
  if (coordinates === null) return;
  UI.highlightShipPlacement(UI.setupBoard, coordinates);
}

function handleDrop(e) {
  e.preventDefault();
  const start = getCellCoordinates(e);
  const { ship, orientation } = dragState;
  if (!activePlayer.board.isValidCoordinates(ship, start, orientation)) return;

  activePlayer.board.placeShip(ship, start, orientation);
  clearPreview();
  renderSetupShips();
}

function dragShip(e) {
  dragState.ship = e.target.dataset.shipType;
}

function clearDraggedShip() {
  dragState.ship = null;
}