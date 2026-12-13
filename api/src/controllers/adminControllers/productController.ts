
import type { Request, Response, NextFunction } from 'express';
import * as productService from '../../services/adminServices/productService.js';
import { ApiError } from '../../middlewares/errorHandler.js';
import logger from '../../utils/logger.js';

export const handlePatchProductAvailability = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { restaurantId } = req;
    const { id } = req.params; // params are strings by default
    const productId = Number(id);
    const { isAvailable }: { isAvailable: boolean } = req.body;

    logger.info(`Atualizando disponibilidade do produto ${productId} para ${isAvailable} no restaurante ${restaurantId}`);

    // validate that id is a numeric integer
    if (Number.isNaN(productId) || !Number.isInteger(productId) || productId <= 0) {
      throw new ApiError(400, 'ID do produto deve ser um número inteiro positivo válido');
    }

    if (typeof isAvailable !== 'boolean') {
      throw new ApiError(400, 'isAvailable deve ser um booleano');
    }

    const result = await productService.updateProductAvailability(restaurantId, productId, isAvailable);

    res
      .status(200)
      .json({ message: 'Disponibilidade do produto atualizada com sucesso' });
  } catch (error) {
    next(error);
  }
};

export const handleCreateProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { restaurantId } = req;
    const { name, description, price, availableDays, filePath }: { name: string; description: string | null; price: number; availableDays: string[]; filePath: string; } = req.body;

    logger.info(`Criando novo produto para o restaurante: ${restaurantId}`);

    // validate request body
    if (!name || !price || !availableDays || !filePath) {
      throw new ApiError(400, 'Dados do produto inválidos: nome, preço, dias disponíveis e path da imagem são obrigatórios');
    }

    const result = await productService.addNewProduct(restaurantId, { name, description, price, availableDays, filePath });

    res
      .status(201)
      .json({ message: 'Produto criado com sucesso', product: result });
  } catch (error) {
    next(error);
  }
};

export const handleUpdateProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { restaurantId } = req;
    const { id } = req.params; // params are strings by default
    const productId = Number(id);
    const { name, description, price, availableDays, filePath }:
      { name: string; description: string | null; price: number; availableDays: string[]; filePath: string; } = req.body;

    logger.info(`Atualizando produto ${productId} do restaurante: ${restaurantId}`);

    // validate request body
    if (!name || !price || !availableDays || !filePath) {
      logger.warn(`Dados do produto inválidos: nome, preço, dias disponíveis e path da imagem são obrigatórios`);
      throw new ApiError(400, 'Dados do produto inválidos: nome, preço, dias disponíveis e path da imagem são obrigatórios');
    }

    // validate that id is a numeric integer
    if (Number.isNaN(productId) || !Number.isInteger(productId) || productId <= 0) {
      logger.warn(`ID do produto inválido: ${productId}`);
      throw new ApiError(400, 'ID do produto deve ser um número inteiro positivo válido');
    }

    const result = await productService.updateProduct(restaurantId, productId, { name, description, price, availableDays, filePath });

    res
      .status(200)
      .json({ message: 'Produto atualizado com sucesso', product: result });
  } catch (error) {
    next(error);
  }
};

export const handleDeleteProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { restaurantId } = req;
    const { id } = req.params; // params are strings by default
    const productId = Number(id);

    logger.info(`Excluindo produto ${productId} do restaurante: ${restaurantId}`);

    // validate that id is a numeric integer
    if (Number.isNaN(productId) || !Number.isInteger(productId) || productId <= 0) {
      throw new ApiError(400, 'ID do produto deve ser um número inteiro positivo válido');
    }

    const result = await productService.removeProduct(restaurantId, productId);

    res
      .status(200)
      .json({ message: 'Produto excluído com sucesso' });
  } catch (error) {
    next(error);
  }
};

