import { Ship } from "./ship.js"

export class GameBoard {
  constructor() {
    this.ships = {
      carrier: { ship: new Ship(5), coordinates: []},
      battleship: { ship: new Ship(4), coordinates: []},
      cruiser: { ship: new Ship(3), coordinates: []},
      submarine: { ship: new Ship(3), coordinates: []},
      destroyer: { ship: new Ship(2), coordinates: []}
    }
  }

  placeShip(shipType, coordinates) {
    if(this.ships[shipType] === undefined) throw Error("This ship does not exist");
    if(this.isOccupied(coordinates)) throw Error("Tile is occupied");

    this.ships[shipType].coordinates = coordinates;
  }

  isOccupied(passedCoordinates) {
    // loops coordinates from gameboard ships
    for(const { coordinates } of Object.values(this.ships)) {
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
}