import { ShoppingCartModel } from "./model";
import { MongoDbRepository } from "./mongodb.repository";
import { ShoppingCartMapper } from "./shopping-cart.mapper";

export class AddProductItemToShoppingCartHandler
{
  constructor(
    private repository: MongoDbRepository<ShoppingCartModel>,
    private mapper: ShoppingCartMapper,
    private eventBus: EventBus
  ) {}

  async handle(command: AddProductItemToShoppingCart): Promise<void> {
    const modelShoppingCard = await this.repository.find(command.shoppingCartId);

    if (modelShoppingCard === null) {
      throw Error(`Shopping cart with id ${command.shoppingCartId} not found!`);
    }

    const aggregateShoppingCard = this.mapper.toAggregate(modelShoppingCard);
    aggregateShoppingCard.addProductItem(command.productItem);
    const updatedModelShoppingCard = this.mapper.toModel(aggregateShoppingCard)
    
    await this.repository.add(updatedModelShoppingCard);

    for (const event of aggregateShoppingCard.dequeueUncomittedEvents()) {
      await this.eventBus.publish(event);
    }
  }
}
