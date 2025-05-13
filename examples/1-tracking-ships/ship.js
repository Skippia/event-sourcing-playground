export class Ship {
  constructor() {
    this.shipId = null;
    this.name = null;
    this.currentPort = null;
    this.daysAtSea = 0;
    this.lastDepartureDate = null;
  }

  // Apply events to rebuild state
  apply(event) {
    switch (event.type) {
      case 'ShipCreated':
        this.shipId = event.shipId;
        this.name = event.name;
        break;
      case 'ArrivalEvent':
        this.currentPort = event.port;
        if (this.lastDepartureDate) {
          const days = Math.floor(
            (event.date - this.lastDepartureDate) / (1000 * 60 * 60 * 24)
          );
          this.daysAtSea += days;
          this.lastDepartureDate = null;
        }
        break;
      case 'DepartureEvent':
        this.currentPort = null;
        this.lastDepartureDate = event.date;
        break;
    }
  }
}
