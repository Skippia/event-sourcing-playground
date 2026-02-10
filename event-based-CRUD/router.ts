import { Collection } from "mongodb";
import { removeProductItemFromShoppingCart } from "./handlers";
import { store } from "./store";
import { NextFunction, Router, Response } from "express";
import { ShoppingCartModel } from "./model";
import { ShoppingCart } from "./types";

export const removeProductItemFromShoppingCartRoute = (
  carts: Collection<ShoppingCartModel>,
  eventBus: EventBus,
  router: Router
) =>
  router.delete(
    '/customers/:customerId/shopping-carts/:shoppingCartId/product-items',
    async (
      request: RemoveProductItemFromShoppingCartRequest,
      response: Response,
      next: NextFunction
    ) => {
      try {
        const command = from(request);
        // Load cart aggregate
        const cart: ShoppingCart = await getShoppingCart(carts, command.data.shoppingCartId);
        // Generate event based on command and cart aggregate
        const event = removeProductItemFromShoppingCart(command, cart);

        await store(carts, event);
        // Publish event to event bus
        await eventBus.publish(event);

        response.sendStatus(200);
      } catch (error) {
        console.error(error);
        next(error);
      }
    }
  );
