import db from '../../client.js';
import logger from '../../../utils/logger.js';

export const getProductsByIds = async (productsIds: number[]) => {
  logger.info(`Buscando produtos com IDs: ${productsIds.join(', ')}`);
  const products = await db.products.findMany({
    where: {
      id: {
        in: productsIds, // busca todos os produtos cujo ID está neste array
      },
    },
  });

  return products;
};
