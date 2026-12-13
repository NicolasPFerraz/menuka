import db from '../../client.js';
import logger from '../../../utils/logger.js';

export const getRestaurantById = async (restaurantId: number) => {
  logger.info(`Buscando restaurante com ID: ${restaurantId}`);
  const restaurant = await db.restaurants.findUnique({
    where: { id: restaurantId }
  });
  return restaurant;
};