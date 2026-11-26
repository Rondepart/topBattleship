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

export function renderBoardShips(container, shipsCoordinates) {
  for(const ship of shipsCoordinates) {
    for(const [x, y] of ship) {
      const cell = container.querySelector(`[data-x="${x}"][data-y="${y}"]`);
      cell.classList.add("ship");
    }
  }
}

export function colorBoardCell(container, coordinates, result) {
  const [x, y] = coordinates;
  const cell = container.querySelector(`[data-x="${x}"][data-y="${y}"]`);
  cell.classList.add(result);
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