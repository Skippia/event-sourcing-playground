import { EventStore } from "./event-store.js";
import { ShipCommandHandler } from "./ship.command-handler.js";

const eventStore = new EventStore();
const handler = new ShipCommandHandler(eventStore);

// Create a ship and simulate journey
handler.createShip('SHIP_1', 'Black Pearl');
handler.depart('SHIP_1', 'Tortuga', new Date('2023-10-01'));
handler.arrive('SHIP_1', 'Port Royal', new Date('2023-10-05'));

// Rebuild state from events
const ship = eventStore.getShip('SHIP_1');
console.log(ship);
/*
Ship {
  shipId: 'SHIP_1',
  name: 'Black Pearl',
  currentPort: 'Port Royal',
  daysAtSea: 4,
  lastDepartureDate: null
}
*/
