import type { Request, Response, NextFunction } from 'express';
import { ApiError } from './errorHandler.js'
import logger from '../utils/logger.js';

import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  logger.error("JWT_SECRET is not defined in the environment variables");
  throw new ApiError(500, "Not able to authenticate. Please try again later.");
}

const validateToken = (token: string) => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded;
  } catch {
    return null;
  }
}

export const authenticateUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authToken: string | undefined = req.cookies?.authToken;
    if (!authToken) {
      logger.warn("No auth token provided");
      throw new ApiError(401, 'Unauthorized');
    }

    const decoded = validateToken(authToken);

    if (!decoded || typeof decoded !== 'object' || !('customerId' in decoded)) {
      logger.warn("Invalid auth token");
      throw new ApiError(401, 'Unauthorized');
    }

    req.customerId = (decoded as { customerId: number }).customerId;

    next();
  } catch (error) {
    next(error);
  }
};