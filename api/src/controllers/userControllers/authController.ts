import type { Request, Response, NextFunction } from 'express';
import logger from '../../utils/logger.js';

const isProduction = process.env.NODE_ENV === 'production';

export const handleVerifyAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Se chegou aqui, significa que passou pelo middleware de autenticação
    // e o token é válido
    res.status(200).json({
      authenticated: true,
      user: req.customerId // assumindo que o middleware de autenticação coloca o customerId no request
    });
  } catch (error) {
    next(error);
  }
};

export const handleLogout = async (req: Request, res: Response, next: NextFunction) => {
  try {
    logger.info('Logout de usuário');
    res
      .clearCookie('authToken', {
        httpOnly: isProduction,
        secure: isProduction,
        sameSite: isProduction ? 'none' : 'lax',
      })
      .status(200)
      .json({ message: 'Logout bem-sucedido' });
  } catch (error) {
    next(error);
  }
};

