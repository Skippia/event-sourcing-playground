import { Cargo } from "./domain/aggregates/cargo.js";
import { ArrivalEvent } from "./domain/events.js";
import { Ship } from "./domain/aggregates/ship.js";
import { Registry } from "./infra/registry.js";

async function main() {
  Registry.init();

  // Create domain instances
  const shipAggregate = new Ship('King Roy');
  const cargoAggregate = new Cargo('REF123', 20);
  const cargo2Aggregate = new Cargo('Uni123', 42);

  // Process arrival events
  await Registry.processor.process(new ArrivalEvent(new Date('2024-11-03'), shipAggregate, cargoAggregate));
  // await Registry.processor.process(new ArrivalEvent(new Date('2024-12-03'), shipAggregate, cargo2Aggregate));

  // console.log('After first run:', shipAggregate);

  // Replay all events to rebuild state
  await Registry.processor.replay(shipAggregate);
  // console.log('After replay:', shipAggregate);
}

main().catch(console.error);
