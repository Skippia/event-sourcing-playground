import { ArrivalEvent, LoadEvent, DepartureEvent, UnloadEvent } from "./domain/events";
import { Ship } from "./domain/ship";
import { Port, Cargo } from "./domain/value-objects";
import { EventProcessor } from "./infra/event-processor";

const main = async () => {
  const processor = new EventProcessor();
  const krShip = new Ship('King Roy');
  const sfPort = new Port('San Francisco', 'US');
  const vanPort = new Port('Vancouver', 'CA');
  const candiesCargo = new Cargo('Candies');
  const tomatoesCargo = new Cargo('Tomatoes');

  // Simulate movements
  await processor.process(new ArrivalEvent(new Date(2005,10,2), krShip, vanPort));
  await processor.process(new LoadEvent(new Date(2005,10,2), krShip, candiesCargo));
  await processor.process(new LoadEvent(new Date(2005,10,2), krShip, tomatoesCargo));
  await processor.process(new DepartureEvent(new Date(2005,10,3), krShip));

  await processor.process(new ArrivalEvent(new Date(2005,10,4), krShip, sfPort));
  await processor.process(new UnloadEvent(new Date(2005,10,5), krShip, candiesCargo));

  console.log('After first run:', krShip);

  // Replay from scratch
  await processor.replay();
  console.log('After replay:', krShip);
}

main();
