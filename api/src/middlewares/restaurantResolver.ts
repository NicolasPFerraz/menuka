import type { Request, Response, NextFunction } from 'express';
import db from '../db/client.js';
import { ApiError } from './errorHandler.js';
import logger from '../utils/logger.js';

const convertToId = async (host: string): Promise<number> => {
  let hostname: string;

  try {
    // Se o host tiver protocolo, parseia normalmente
    hostname = new URL(host).hostname;
  } catch {
    // Se vier só o domínio (sem https://), usa diretamente
    hostname = host;
  }

  const restaurantHost = hostname.split('.')[0];
  if (!restaurantHost) throw new ApiError(400, 'Restaurant name not found in the host');

  const restaurant = await db.restaurants.findUnique({
    where: { host_name: restaurantHost },
  });

  if (!restaurant) throw new ApiError(404, 'Restaurant not found');

  return restaurant.id;
};

const restaurantResolver = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const host = process.env.NODE_ENV === 'production' ? req.headers.host : process.env.HOST
    
    if (!host || typeof host !== 'string') {
      logger.warn("Host header missing or invalid");
      throw new ApiError(400, 'Host header missing or invalid');
    }

    const restaurantId = await convertToId(host);
    req.restaurantId = restaurantId;
    next();
  } catch (error) {
    next(error);
  }
};

export default restaurantResolver;