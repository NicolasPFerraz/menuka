import type { Request, Response, NextFunction } from 'express';
import * as customerService from '../../services/userServices/customerService.js';
import logger from '../../utils/logger.js';

export const getCustomerAddress = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const customerId = req.customerId as number;

    logger.info(`Buscando endereço do cliente: ${customerId}`);

    const result = await customerService.getCustomerAddress(customerId);

    res
      .status(200)
      .json(result);
  } catch (error) {
    next(error);
  }
};
