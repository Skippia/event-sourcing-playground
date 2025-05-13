export class ShipCreated {
  constructor(shipId, name) {
    this.type = 'ShipCreated';
    this.shipId = shipId;
    this.name = name;
  }
}

export class ArrivalEvent {
  constructor(shipId, port, date) {
    this.type = 'ArrivalEvent';
    this.shipId = shipId;
    this.port = port;
    this.date = date;
  }
}

export class DepartureEvent {
  constructor(shipId, port, date) {
    this.type = 'DepartureEvent';
    this.shipId = shipId;
    this.port = port;
    this.date = date;
  }
}
