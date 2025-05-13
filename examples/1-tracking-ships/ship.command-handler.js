import { ShipCreated, DepartureEvent, ArrivalEvent } from './events.js'

export class ShipCommandHandler {
  constructor(eventStore) {
    this.eventStore = eventStore;
  }

  createShip(shipId, name) {
    const event = new ShipCreated(shipId, name);
    this.eventStore.save(shipId, event);
  }

  depart(shipId, port, date = new Date()) {
    const event = new DepartureEvent(shipId, port, date);
    this.eventStore.save(shipId, event);
  }

  arrive(shipId, port, date = new Date()) {
    const event = new ArrivalEvent(shipId, port, date);
    this.eventStore.save(shipId, event);
  }
} 
