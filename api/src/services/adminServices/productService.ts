import * as productRepository from '../../db/repositories/adminRepositories/productRepository.js';
import logger from '../../utils/logger.js';

import { ApiError } from '../../middlewares/errorHandler.js';

export const updateProductAvailability = async (restaurantId: number, productId: number, isAvailable: boolean) => {
  logger.info(`Buscando produto ${productId} para atualização de disponibilidade no restaurante ${restaurantId}`);
  const product = await productRepository.findProductById(restaurantId, productId);

  if (!product || Object.keys(product).length === 0) {
    logger.error(`Produto ${productId} não encontrado para o restaurante ${restaurantId}`);
    throw new ApiError(404, 'Produto não encontrado');
  }

  if (product.active === isAvailable) {
    logger.warn(`A nova disponibilidade (${isAvailable}) é a mesma que a disponibilidade atual do produto ${productId}`);
    throw new ApiError(400, 'A nova disponibilidade deve ser diferente da disponibilidade atual');
  }

  logger.info(`Atualizando disponibilidade do produto ${productId} para ${isAvailable}`);
  const result = await productRepository.updateProductAvailability(restaurantId, productId, isAvailable);

  if (!result) {
    logger.error(`Falha ao atualizar a disponibilidade do produto ${productId}`);
    throw new ApiError(500, 'Falha ao atualizar a disponibilidade do produto');
  }

  logger.info(`Disponibilidade do produto ${productId} atualizada com sucesso para ${isAvailable}`);
  return result;
};

export const removeProduct = async (restaurantId: number, productId: number) => {
  logger.info(`Buscando produto ${productId} para remoção no restaurante ${restaurantId}`);
  const product = await productRepository.findProductById(restaurantId, productId);

  if (!product || Object.keys(product).length === 0) {
    logger.error(`Produto ${productId} não encontrado para o restaurante ${restaurantId}`);
    throw new ApiError(404, 'Produto não encontrado');
  }

  logger.info(`Removendo produto ${productId} do restaurante ${restaurantId}`);
  const result = await productRepository.deleteProductById(restaurantId, productId);

  if (!result) {
    logger.error(`Falha ao remover o produto ${productId}`);
    throw new ApiError(500, 'Falha ao remover o produto');
  }
  logger.info(`Produto ${productId} removido com sucesso`);
};

export const addNewProduct = async (
  restaurantId: number,
  productData: {
    name: string;
    description: string | null;
    price: number;
    availableDays: string[];
    filePath: string;
  }
) => {
  const { name, description, price, availableDays, filePath } = productData;

  logger.info(`Criando produto no banco com filePath: ${filePath}`);

  const result = await productRepository.createProductEntry(restaurantId, {
    name,
    description,
    price,
    availableDays,
    filePath,
  });

  if (!result) {
    throw new ApiError(500, 'Falha ao criar produto');
  }

  logger.info(`Produto ${name} criado com sucesso ✅`);
  return result;
};

export const updateProduct = async (
  restaurantId: number,
  productId: number,
  productData: {
    name: string;
    description: string | null;
    price: number;
    availableDays: string[];
    filePath: string;
  }
) => {
  const { name, description, price, availableDays, filePath } = productData;

  logger.info(`Atualizando produto ${productId} do restaurante ${restaurantId}`);

  const result = await productRepository.updateProductById(restaurantId, productId, {
    name,
    description,
    price,
    availableDays,
    filePath,
  });

  if (!result) {
    throw new ApiError(500, 'Falha ao atualizar produto');
  }

  logger.info(`Produto ${name} atualizado com sucesso ✅`);
  return result;
};
