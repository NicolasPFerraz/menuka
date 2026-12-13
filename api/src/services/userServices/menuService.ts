import * as menuRepository from '../../db/repositories/userRepositories/menuRepository.js';
import { ApiError } from '../../middlewares/errorHandler.js';
import logger from '../../utils/logger.js';

export const fetchMenu = async (restaurantId: number, day?: string): Promise<{ menu: object }> => {
  if (day) {
    logger.info(`Buscando cardápio para o dia: ${day}`);
    const menu = await menuRepository.findProductsByDay(day, restaurantId);

    if (!menu || menu.length === 0) {
      logger.warn(`Cardápio não encontrado para o dia: ${day}`);
      throw new ApiError(404, 'Cardápio não encontrado para o dia especificado');
    }
    return { menu };
  }

  logger.info(`Buscando cardápio completo`);
  const menu = await menuRepository.findAllProducts(restaurantId);

  return { menu };
}