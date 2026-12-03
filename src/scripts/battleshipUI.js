export const player1Board = document.querySelector(".board-container-player");
export const player2Board = document.querySelector(".board-container-enemy");
export const gameEndUI = document.querySelector(".game-end-ui");
export const gameEndText = document.querySelector(".game-end-body");
export const restartGame = document.querySelector(".restart-game");
export const quitGame = document.querySelector(".quit-game");
export const sections = document.querySelectorAll("[data-screen]");
export const playComputerBtn = document.querySelector(".play-computer");
export const setupStartBtn = document.querySelector(".setup-start");
export const setupBoard = document.querySelector(".board-container-setup");
export const unplacedShips = document.querySelector(".ships-container");
export const setupOrientationBtn = document.querySelector(".setup-orientation-button");
export const setupRandomizeBtn = document.querySelector(".setup-randomize-button");
export const setupClearBoardBtn = document.querySelector(".setup-clear-button");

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

export function showGameEndUI() {
  gameEndUI.showModal();
}

export function closeGameEndUI() {
  gameEndUI.close();
}

export function showSection(name) {
  for(const section of sections) {
    section.hidden = section.dataset.screen !== name;
  }
}