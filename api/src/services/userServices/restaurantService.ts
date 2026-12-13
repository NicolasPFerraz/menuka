import * as restaurantRepository from '../../db/repositories/userRepositories/restaurantRepository.js'
import { ApiError } from '../../middlewares/errorHandler.js'
import logger from '../../utils/logger.js';

export const getRestaurantAddress = async (restaurantId: number) => {
  const restaurant = await restaurantRepository.getRestaurantById(restaurantId);

  if (!restaurant) {
    logger.warn(`Restaurante não encontrado para o id ${restaurantId}`);
    throw new ApiError(404, 'Restaurant not found for id ' + restaurantId);
  }

  return restaurant.address;
};