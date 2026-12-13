import db from '../../client.js'
import logger from '../../../utils/logger.js';

export const createDeliveryQuote = async (
  restaurantId: number,
  customerAddress: string,
  deliveryFee: number,
  distanceKm: number
) => {
  const deliveryQuote = await db.delivery_quotes.create({
    data: {
      restaurant_id: restaurantId,
      customer_address: customerAddress,
      delivery_fee: deliveryFee,
      distance_km: distanceKm
    }
  })

  return deliveryQuote;
}

export const getValidQuoteById = async (quoteId: number) => {
  logger.info(`Buscando cotação de entrega com ID: ${quoteId}`);
  return await db.delivery_quotes.findFirst({
    where: {
      id: quoteId,
      expires_at: { gt: new Date() } // ainda válido
    }
  })
}
