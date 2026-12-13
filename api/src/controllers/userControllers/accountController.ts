import type { Request, Response, NextFunction } from 'express';
import * as accountService from '../../services/userServices/accountService.js';
import genToken from '../../services/userServices/genToken.js';
import { ApiError } from '../../middlewares/errorHandler.js';
import logger from '../../utils/logger.js';

const isProduction = process.env.NODE_ENV === 'production';

export const handleCreateAccount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { phone, password, name } = req.body;
    const { restaurantId } = req;

    logger.info(`Tentativa de criação de conta para o telefone: ${phone} no restaurante ${restaurantId}`);

    if (typeof phone !== 'string' || typeof password !== 'string' || typeof name !== 'string') {
      throw new ApiError(400, 'Telefone, senha e nome são obrigatórios e devem ser strings');
    }

    const result = await accountService.registerCustomerAccount(restaurantId, phone, name, password);
    const token = genToken(result.id);

    res.cookie('authToken', token, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'lax',
      maxAge: 1000 * 60 * 60 * 24 * 7,
    });

    return res.status(200).json({
      message: "Conta criada com sucesso",
      userId: result.id
    });
  } catch (error) {
    next(error);
  }
};