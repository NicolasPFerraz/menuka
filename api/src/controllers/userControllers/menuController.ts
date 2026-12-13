import type { Request, Response, NextFunction } from 'express';
import * as menuService from '../../services/userServices/menuService.js';
import { ApiError } from '../../middlewares/errorHandler.js';
import logger from '../../utils/logger.js';

export const handleGetMenu = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { day } = req.query;
    const { restaurantId } = req;

    logger.info(`Buscando cardápio para o restaurante ${restaurantId}${day ? ` no dia ${day}` : ''}`);
    
    if (day !== undefined && typeof day !== 'string') {
      throw new ApiError(400, 'Tipo de dia inválido: esperado uma string');
    }

    const result = await menuService.fetchMenu(restaurantId, day);
    res
      .status(200)
      .json(result);
  } catch (error) {
    next(error);
  }
}
