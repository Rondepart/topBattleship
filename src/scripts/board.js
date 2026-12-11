import { Ship } from "./ship.js"

export class GameBoard {
  constructor(size = 10) {
    this.ships = {
      carrier: { ship: new Ship(5), coordinates: []},
      battleship: { ship: new Ship(4), coordinates: []},
      cruiser: { ship: new Ship(3), coordinates: []},
      submarine: { ship: new Ship(3), coordinates: []},
      destroyer: { ship: new Ship(2), coordinates: []}
    }
    this.size = size;
    this.attacksReceived = [];
  }

  getUnplacedShips() {
    const unplacedShips = [];
    for(const [shipType, { ship, coordinates }] of Object.entries(this.ships)) {
      if(coordinates.length === 0) unplacedShips.push({ shipType, shipLength: ship.length });
    }
    return unplacedShips;
  }

  getShipPlacements() {
    return Object.fromEntries(
      Object.entries(this.ships).map(([shipType, { coordinates }]) => [shipType, structuredClone(coordinates)])
    );
  }

  placeShip(shipType, startCoordinates, orientation = "horizontal") {
    const coordinates = this.getValidCoordinates(shipType, startCoordinates, orientation);
    if (coordinates === null) throw Error("Invalid placement");

    this.ships[shipType].coordinates = coordinates;
    return coordinates;
  }

  placeShipsRandomly() {
    this.clearShipCoordinates();
    for(const shipKey of Object.keys(this.ships)) {
      const orientation = Math.floor(Math.random() * 2) === 0 ? "horizontal" : "vertical";
      let shipCoordinates = null;

      while(shipCoordinates === null) {
        const startCoordinates = [];
        const x = Math.floor(Math.random() * this.size);
        const y = Math.floor(Math.random() * this.size);
        startCoordinates.push(x);
        startCoordinates.push(y)
        shipCoordinates = this.getValidCoordinates(shipKey, startCoordinates, orientation);
      }

      this.placeShip(shipKey, shipCoordinates[0], orientation);
    }
  }

  isValidCoordinates(shipType, startCoordinates, orientation = "horizontal") {
    return this.getValidCoordinates(shipType, startCoordinates, orientation) !== null;
  }

  //validates input return orientation if input is good, null otherwise
  parsePlacementInput(shipType, startCoordinates, orientation) {
    if (this.ships[shipType] === undefined) return null;
    if (startCoordinates.length !== 2 || startCoordinates.some((e) => !Number.isInteger(e))) return null;
    if (typeof orientation !== "string") return null;

    const direction = orientation.toLowerCase();
    if (direction !== "horizontal" && direction !== "vertical") return null;

    return direction;
  }

  //return null if input is bad, { status, coordinates } otherwise
  getPlacementPreview(shipType, startCoordinates, orientation = "horizontal") {
    const direction = this.parsePlacementInput(shipType, startCoordinates, orientation);
    if(direction === null) return null;

    const { ship } = this.ships[shipType];
    const coordinates = this.buildShipCoordinates(startCoordinates, direction, ship.length);
    const valid = !this.isOccupied(coordinates, shipType) && this.onBoard(coordinates);
    
    const visibleCoordinates = coordinates.filter((cell) => { return this.onBoard([cell]) });
    
    return { status: valid ? "valid" : "invalid", coordinates: visibleCoordinates};
  }

  //return valid coordinates, null otherwise
  getValidCoordinates(shipType, startCoordinates, orientation = "horizontal") {
    const preview = this.getPlacementPreview(shipType, startCoordinates, orientation);
    if(preview === null || preview.status === "invalid") return null; 

    return preview.coordinates;
  }

  buildShipCoordinates(startCoordinates, orientation, shipLength) {
    let axis;
    switch (orientation) {
      case "horizontal":
        axis = 0;
        break;
      case "vertical":
        axis = 1;
        break;
      default:
        throw Error("Invalid orientation");
    }

    const coordinates = []
    for(let i = 0; i < shipLength; i++) {
      const cell = [startCoordinates[0], startCoordinates[1]];
      cell[axis] += i;
      coordinates.push(cell);
    }
    return coordinates;
  }
  
  clearShipCoordinates() {
    for(const ship of Object.values(this.ships)) {
      ship.coordinates = [];
    }
  }

  onBoard(coordinates) {
    for(const cell of coordinates) {
      if(cell.some((e) => e < 0 || e >= this.size)) return false;
    }
    return true;
  }
  
  isOccupied(passedCoordinates, ignoreShip = null) {
    // loops coordinates from gameboard ships
    for(const [shipType, { coordinates }] of Object.entries(this.ships)) {
      // does not guard coordinates from the ship itself
      if(shipType === ignoreShip) continue;
      //loops coordinates from passed values  
      for(const newCoordinates of passedCoordinates) {
        if(coordinates.some((e) => this.equalArray(e, newCoordinates))) return true;
      }
    }
    return false;
  }
  
  equalArray(arr1, arr2) {
    if(arr1.length !== arr2.length) return false;

    for(let i = 0; i < arr1.length; i++) {
      const a = arr1[i];
      const b = arr2[i];

      if(a !== b)  return false;
    }
    return true;
  }

  receiveAttack(atkCoordinates) {
    if(this.isAlreadyAttacked(atkCoordinates)) return { result: "attacked", ship: null };
    const shipType = this.getShipAt(atkCoordinates);
    let result = "miss";

    if(shipType !== null) {
      const { ship } = this.ships[shipType];
      ship.hit();
      result = ship.isSunk() ? "sunk" : "hit";
      this.attacksReceived.push({ coordinates: atkCoordinates, result });
      return { result, ship: shipType };
    }

    this.attacksReceived.push({ coordinates: atkCoordinates, result: "miss" });
    return { result, ship: shipType };
  }

  getShipAt(passedCoordinates) {
    for(const [ship, { coordinates }] of Object.entries(this.ships)) {
      if(coordinates.some((e) => this.equalArray(e, passedCoordinates))) {
        return ship;
      }
    }
    return null;
  }

  isAlreadyAttacked(passedCoordinates) {
    for(const { coordinates } of this.attacksReceived){
      if(this.equalArray(coordinates, passedCoordinates)) {
        return true;
      }
    }
    return false;
  }

  getUnsunkHitCoordinates() {
    const hitCoordinates = [];
    for(const { ship, coordinates } of Object.values(this.ships)) {
      if(ship.isSunk()) continue;
      hitCoordinates.push(...coordinates.filter(cell => this.isAlreadyAttacked(cell)));
    }
    return hitCoordinates;
  }

  getSunkCoordinates() {
    const sunkShips = [];
    for(const { ship, coordinates } of Object.values(this.ships)) {
      if(ship.isSunk()) sunkShips.push(...coordinates);
    }
    return sunkShips;
  }

  allShipSunk() {
    for(const { ship } of Object.values(this.ships)) {
      if(!ship.isSunk()) return false;
    }
    return true;
  }
}