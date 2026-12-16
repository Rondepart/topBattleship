// navigation
export const playSingleplayerBtn = document.querySelector(".play-single-player");
export const playMultiplayerBtn = document.querySelector(".play-multiplayer-local");
export const sections = document.querySelectorAll("[data-screen]");
export const restartGameBtn = document.querySelector(".restart-game-button");
export const quitGameBtn = document.querySelector(".quit-game-button");
export const backDialog = document.querySelector(".back-dialog")
export const backBtn = document.querySelector(".back-button");
export const backConfirmBtn = document.querySelector(".back-confirm-button");
export const backCancelBtn = document.querySelector(".back-cancel-button");
// setup
export const passScreenUI = document.querySelector(".pass-screen");
export const passScreenHeader = document.querySelector(".pass-screen-header");
export const setupOrientationBtn = document.querySelector(".setup-orientation-button");
export const setupRandomizeBtn = document.querySelector(".setup-randomize-button");
export const setupClearBoardBtn = document.querySelector(".setup-clear-button");
export const setupBoard = document.querySelector(".board-container-setup");
export const unplacedShips = document.querySelector(".ships-container");
export const setupConfirmBtn = document.querySelector(".setup-confirm");
// game
export const gameBoard = document.querySelector(".board-container-game");
export const gameEndUI = document.querySelector(".game-end-ui");
export const gameEndText = document.querySelector(".game-end-body");
// general
export const header = document.querySelector(".header");
export const headerBanner = document.querySelector(".header-banner");

export function renderBoardCell(container, cells = 10) {
  container.replaceChildren();
  for(let y = 0; y < cells; y++) {
    for(let x = 0; x < cells; x++) {
      const cell = document.createElement("div");
      cell.classList.add("cell");
      cell.dataset.x = x;
      cell.dataset.y = y;
      container.appendChild(cell);
    }
  }
}

export function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1)
}

export function renderOrientation(orientationStr) {
  setupOrientationBtn.textContent = `Orientation: ${capitalize(orientationStr)}`;
}

export function renderUnplacedShips(container, shipList) {
  container.replaceChildren();
  for(const { shipType, shipLength } of shipList) {
    const unplacedShipWrapper = document.createElement("div");
    const unplacedShipText = document.createElement("span");
    const unplacedShip = document.createElement("div");

    unplacedShipWrapper.classList.add("unplaced-ship-wrapper");
    unplacedShipText.classList.add("unplaced-ship-text");
    unplacedShip.classList.add("unplaced-ship", `${shipType}`);

    unplacedShipText.textContent = `${capitalize(shipType)} (${shipLength})`;
    unplacedShip.dataset.shipType = shipType;
    unplacedShip.draggable = true;

    unplacedShipWrapper.appendChild(unplacedShipText);
    unplacedShipWrapper.appendChild(unplacedShip);
    container.appendChild(unplacedShipWrapper);
  }
}

export function highlightShipPlacement(container, coordinates, status) {
  const placementType = status === "valid" ? "ship-placement" : "invalid-ship-placement";
  for(const [x, y] of coordinates) {
    const colorCell = container.querySelector(`[data-x="${x}"][data-y="${y}"]`);
  
    colorCell.classList.add(placementType);
  }
}

export function clearShipPlacement(container) {
  const previewCells = container.querySelectorAll(".ship-placement, .invalid-ship-placement");
  for(const cell of previewCells) {
    cell.classList.remove("ship-placement", "invalid-ship-placement");
  }
}

export function renderBoardShips(container, shipPlacements) {
  // remove stale ships
  container.querySelectorAll(".cell").forEach((e) => {
    e.classList.remove("ship");
    e.removeAttribute("draggable");
    delete e.dataset.shipType;
  })

  for(const [shipType, coordinates] of Object.entries(shipPlacements)) {
    for(const [x ,y] of coordinates) {
      const cell = container.querySelector(`[data-x="${x}"][data-y="${y}"]`);
      cell.classList.add("ship");
      cell.draggable = true;
      cell.dataset.shipType = shipType;
    }
  }
}

export function colorBoardCell(container, coordinates, result) {
  for(const [x, y] of coordinates) {
      const cell = container.querySelector(`[data-x="${x}"][data-y="${y}"]`);
      cell.classList.add(result);
  }
}

export function renderGameBoard(container, playerBoard, showShips = false) {
  renderBoardCell(container);
  const shipsCoordinates = playerBoard.getShipPlacements();
  const attacksReceived = playerBoard.attacksReceived;
  const sunkCoordinates = playerBoard.getSunkCoordinates();
  
  if(showShips) renderBoardShips(container, shipsCoordinates);

  for(const { coordinates, result } of attacksReceived) {
    colorBoardCell(container, [coordinates], result);
  }

  if(sunkCoordinates.length > 0) colorBoardCell(container, sunkCoordinates, "sunk");
}

export function showSetupBanner(name) {
  headerBanner.textContent = `${name}'s turn to place ships`;
}

export function showGameBannerText(name) {
  headerBanner.textContent = `${name}'s turn to attack`;
}

export function showGameEndUI(name) {
  gameEndText.textContent = `${name} wins`;
  gameEndUI.showModal();
}

export function closeGameEndUI() {
  gameEndUI.close();
}

export function showPassScreen(name) {
  passScreenHeader.textContent = `Pass device to ${name}`
  passScreenUI.showModal();
}

export function closePassScreen() {
  passScreenUI.close();
}

export function showBackModal() {
  backDialog.showModal();
}

export function closeBackModal() {
  backDialog.close();
}

export function showSection(name) {
  header.hidden = name === "start";
  for(const section of sections) {
    section.hidden = section.dataset.screen !== name;
  }
}