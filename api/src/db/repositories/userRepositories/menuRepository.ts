import db from '../../client.js';
import type { products } from '@prisma/client';
import logger from '../../../utils/logger.js';

export const findAllProducts = async (restaurantId: number): Promise<products[]> => {
  logger.info(`Buscando todos os produtos para o restaurante: ${restaurantId}`);
  const products = await db.products.findMany({
    where: {
      restaurant_id: restaurantId,
    },
    orderBy: {
      id: 'asc',
    },
  });

  return products;
}

export const findProductsByDay = async (day: string, restaurantId: number): Promise<products[]> => {
  logger.info(`Buscando produtos para o restaurante ${restaurantId} no dia: ${day}`);
  const products = await db.products.findMany({
    where: {
      restaurant_id: restaurantId,
      available_days: {
        has: day,
      },
    },
  });

  return products;
}
