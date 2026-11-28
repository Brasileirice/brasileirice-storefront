import { quoteShipping, type ShippingRules } from '@/domain/shipping/shipping';
import type { ShippingService } from '../contracts';

export const createTableShippingService = (rules: ShippingRules): ShippingService => ({
  async quote(cep, itemCount) {
    return quoteShipping(cep, itemCount, rules);
  },
});
