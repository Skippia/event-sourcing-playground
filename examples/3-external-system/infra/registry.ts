import { LoggedPricingGateway } from "./logged-pricing-gateway.js";
import { RealPricingGateway } from "./pricing-gateway.js";
import { EventProcessor } from "./processor.js";
import { QueryLog } from "./query-log.js";

export const Registry = {
  processor: new EventProcessor(),
  queryLog: new QueryLog(),
  pricingGateway: null as LoggedPricingGateway | null,

  init() {
    const real = new RealPricingGateway();
    this.pricingGateway = new LoggedPricingGateway(real, this.queryLog, this.processor);
  }
};
