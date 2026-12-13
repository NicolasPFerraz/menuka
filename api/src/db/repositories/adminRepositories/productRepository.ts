import db from '../../client.js';
import logger from '../../../utils/logger.js';

export const findProductById = async (restaurantId: number, productId: number) => {
  logger.info(`Buscando produto ${productId} para o restaurante: ${restaurantId}`);
  return db.products.findFirst({
    where: {
      id: productId,
      restaurant_id: restaurantId,
    },
  });
};

export const updateProductAvailability = async (restaurantId: number, productId: number, isAvailable: boolean) => {
  logger.info(`Atualizando disponibilidade do produto ${productId} para ${isAvailable} no restaurante ${restaurantId}`);
  return db.products.updateMany({
    where: {
      id: productId,
      restaurant_id: restaurantId,
    },
    data: {
      active: isAvailable,
    },
  });
};

export const updateProductById = async (
  restaurantId: number,
  productId: number,
  productData: { name: string; description: string | null; price: number; availableDays: string[]; filePath: string; }
) => {
  logger.info(`Atualizando produto ${productId} do restaurante: ${restaurantId}`);
  const { name, description, price, availableDays, filePath } = productData;

  return db.products.updateMany({
    where: {
      id: productId,
      restaurant_id: restaurantId,
    },
    data: {
      name,
      description,
      price,
      available_days: availableDays,
      file_path: filePath,
    },
  });
};

export const deleteProductById = async (restaurantId: number, productId: number) => {
  logger.info(`Excluindo produto ${productId} do restaurante: ${restaurantId}`);
  return db.products.deleteMany({
    where: {
      id: productId,
      restaurant_id: restaurantId,
    },
  });
};

export const createProductEntry = async (
  restaurantId: number,
  productData: { name: string; description: string | null; price: number; availableDays: string[]; filePath: string; }
) => {
  logger.info(`Criando novo produto para o restaurante: ${restaurantId}`);
  const { name, description, price, availableDays, filePath } = productData;

  return db.products.create({
    data: {
      name,
      description,
      price,
      available_days: availableDays,
      file_path: filePath,
      restaurant_id: restaurantId,
    },
  });
};