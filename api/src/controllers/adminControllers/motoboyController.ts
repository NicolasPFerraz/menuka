
import type { Request, Response, NextFunction } from 'express';
import * as motoboyService from '../../services/adminServices/motoboyService.js';
import { ApiError } from '../../middlewares/errorHandler.js';
import logger from '../../utils/logger.js';

export const handleCreateMotoboy = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { restaurantId } = req;
    const { name, phone }: { name: string; phone: string; } = req.body;

    logger.info(`Criando novo motoboy para o restaurante: ${restaurantId} - Nome: ${name}`);

    if (!name || !phone) {
      logger.warn(`Dados do motoboy inválidos: nome e telefone são obrigatórios`);
      throw new ApiError(400, 'Dados do motoboy inválidos: nome e telefone são obrigatórios');
    }

    const result = await motoboyService.addNewMotoboy(restaurantId, { name, phone });

    res
      .status(201)
      .json({ message: 'Motoboy criado com sucesso', motoboy: result });
  } catch (error) {
    next(error);
  }
};

export const handleUpdateMotoboyAvailability = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { restaurantId } = req;
    const { isAvailable }: { isAvailable: boolean; } = req.body;
    const { id } = req.params;
    const motoboyId = Number(id);

    if (typeof isAvailable !== 'boolean') {
      logger.warn(`Dados inválidos para atualização de disponibilidade do motoboy ${motoboyId}: isAvailable deve ser um booleano`);
      throw new ApiError(400, 'isAvailable deve ser um booleano');
    }

    logger.info(`Atualizando disponibilidade do motoboy ${motoboyId} para ${isAvailable} no restaurante ${restaurantId}`);

    const result = await motoboyService.updateMotoboyAvailability({ restaurant_id: restaurantId, motoboy_id: motoboyId, isAvailable });

    res
      .status(200)
      .json({ message: 'Disponibilidade do motoboy atualizada com sucesso', motoboy: result });
  } catch (error) {
    next(error);
  }
};

export const handleGetAllMotoboys = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { restaurantId } = req;
    logger.info(`Buscando todos os motoboys para o restaurante: ${restaurantId}`);

    const motoboys = await motoboyService.getAllMotoboys(restaurantId);

    res
      .status(200)
      .json(motoboys);
  } catch (error) {
    next(error);
  }
};

export const handleDeleteMotoboy = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { restaurantId } = req;
    const { id } = req.params;
    const motoboyId = Number(id);

    logger.info(`Deletando motoboy ${motoboyId} do restaurante ${restaurantId}`);

    if (Number.isNaN(motoboyId) || !Number.isInteger(motoboyId) || motoboyId <= 0) {
      logger.warn(`ID do motoboy inválido: ${motoboyId}`);
      throw new ApiError(400, 'ID do motoboy deve ser um número inteiro positivo válido');
    }

    await motoboyService.deleteMotoboy(restaurantId, motoboyId);

    res
      .status(204)
      .send();
  } catch (error) {
    next(error);
  }
};
