import { Ship } from "./ship.js";

export class EventStore {
  constructor() {
    this.events = new Map(); // shipId → events[]
  }

  save(shipId, event) {
    if (!this.events.has(shipId)) {
      this.events.set(shipId, []);
    }
    this.events.get(shipId).push(event);
  }

  getShip(shipId) {
    const ship = new Ship();
    const events = this.events.get(shipId) || [];
    events.forEach(event => ship.apply(event));
    return ship;
  }
}
