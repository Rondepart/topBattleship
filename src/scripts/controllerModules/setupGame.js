import * as UI from "../battleshipUI.js";

let activePlayer = null;
const initDragState = () => ({
  ship: null,
  orientation: "horizontal"
});

let dragState = initDragState();

export function showSetupScreen(player) {
  dragState = initDragState();
  activePlayer = player;
  renderSetup();
  renderSetupShips();
}

function renderSetup() {
  UI.renderOrientation(dragState.orientation);
  UI.renderBoardCell(UI.setupBoard);
  UI.showSection("setup");
  UI.showSetupBanner(activePlayer.name);
}

function renderSetupShips() {
  const unplacedShips = activePlayer.board.getUnplacedShips();
  UI.renderUnplacedShips(UI.unplacedShips, unplacedShips);
  UI.renderBoardShips(UI.setupBoard, getShipPlacements());
  UI.setupConfirmBtn.disabled = unplacedShips.length > 0;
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
  UI.renderOrientation(dragState.orientation);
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
  const preview = activePlayer.board.getPlacementPreview(
    dragState.ship,
    getCellCoordinates(e),
    dragState.orientation
  );
  
  if (preview === null) return;
  UI.highlightShipPlacement(UI.setupBoard, preview.coordinates, preview.status);
}

function handleDrop(e) {
  e.preventDefault();
  const start = getCellCoordinates(e);
  const { ship, orientation } = dragState;
  clearPreview();
  if (!activePlayer.board.isValidCoordinates(ship, start, orientation)) return;

  activePlayer.board.placeShip(ship, start, orientation);
  renderSetupShips();
}

function dragShip(e) {
  dragState.ship = e.target.dataset.shipType;
}

function clearDraggedShip() {
  dragState.ship = null;
}