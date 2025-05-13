import { Ship } from './ship';
import { LoadEvent } from './events';
import { EventProcessor } from './processor';

const main = async () => {
  const processor = new EventProcessor();
  const ship = new Ship('Sea Queen');
  
  // 1. Load 5 units
  const ev1 = new LoadEvent(new Date(), ship, 5);
  await processor.process(ev1);
  console.log(ship.cargoCount);    // 5
  
  // 2. Load another 3 units
  const ev2 = new LoadEvent(new Date(), ship, 3);
  await processor.process(ev2);
  console.log(ship.cargoCount);    // 8
  
  // 3. Undo last load
  processor.undoLast();
  console.log(ship.cargoCount);    // 5

  console.log('------------')
  // 4. Full replay (5->8->5)
  processor.replay();
  console.log(ship.cargoCount);    // 5
  
}

main()
