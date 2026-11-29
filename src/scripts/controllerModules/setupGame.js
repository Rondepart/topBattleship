import * as UI from "../battleshipUI.js";

let activePlayer = null;
let dragState = { 
  ship: null,
  orientation: "horizontal"
}

export function showSetupScreen(player) {
  activePlayer = player;
  renderSetup();
  renderUnplacedShips();
}

function renderSetup() {
  UI.renderBoardCell(UI.setupBoard);
  UI.showSection("setup");
}

function renderUnplacedShips() {
  UI.renderUnplacedShips(UI.unplacedShips, activePlayer.board.getUnplacedShips());
}

// listeners
export function initSetupListeners() {
  UI.setupBoard.addEventListener("dragover", (e) =>{ handleDragOver(e) });
  UI.setupBoard.addEventListener("drop", (e) => { handleDrop(e) });
  UI.setupBoard.addEventListener("dragstart", (e) => { dragShip(e) });
  UI.setupBoard.addEventListener("dragend", clearDraggedShip);
  UI.setupBoard.addEventListener("dragleave", ()=> { UI.clearShipPlacement(UI.setupBoard) });
  UI.unplacedShips.addEventListener("dragstart", (e) => { dragShip(e) });
  UI.unplacedShips.addEventListener("dragend", clearDraggedShip);
}

function dragShip(e) {
  dragState.ship = e.target.dataset.shipType;
}

function clearDraggedShip() {
  dragState.ship = null;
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
  renderUnplacedShips();
  UI.renderBoardShips(UI.setupBoard, activePlayer.board.getShipPlacements());
}