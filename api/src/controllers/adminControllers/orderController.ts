import type { Request, Response, NextFunction } from 'express';
import * as orderService from '../../services/adminServices/orderService.js';
import { ApiError } from '../../middlewares/errorHandler.js';
import logger from '../../utils/logger.js';

import type { OrderStatus } from '../../constants/order.js';
import { validStatuses } from '../../constants/order.js';

export const handleGetOrders = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { restaurantId } = req;

    logger.info(`Buscando pedidos para o restaurante: ${restaurantId}`);

    const result = await orderService.fetchOrders(restaurantId);

    res
      .status(200)
      .json(result);
  } catch (error) {
    next(error);
  }
};

export const handlePatchOrderStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { restaurantId } = req;
    const { id } = req.params; // params are strings by default
    const orderId = Number(id);
    const { status }: { status: OrderStatus } = req.body;

    logger.info(`Atualizando status do pedido ${orderId} para ${status} no restaurante ${restaurantId}`);

    // validate that id is a numeric integer
    if (Number.isNaN(orderId) || !Number.isInteger(orderId) || orderId <= 0) {
      logger.warn(`ID do pedido inválido: ${orderId}`);
      throw new ApiError(400, 'ID do pedido deve ser um número inteiro positivo válido');
    }

    if (!validStatuses.includes(status)) {
      logger.warn(`Status de pedido inválido fornecido: ${status}`);
      throw new ApiError(400, 'Status de pedido inválido');
    }

    const result = await orderService.updateOrderStatus(restaurantId, orderId, status);

    res
      .status(200)
      .json({ message: 'Status do pedido atualizado com sucesso' });
  } catch (error) {
    next(error);
  }
};

export const handleAssignMotoboy = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { restaurantId } = req;
    const { id } = req.params; // params are strings by default
    const orderId = Number(id);
    const { motoboyId }: { motoboyId: number } = req.body;

    logger.info(`Atribuindo motoboy ${motoboyId} ao pedido ${orderId} no restaurante ${restaurantId}`);

    // validate that id is a numeric integer
    if (Number.isNaN(orderId) || !Number.isInteger(orderId) || orderId <= 0) {
      logger.warn(`ID do pedido inválido: ${orderId}`);
      throw new ApiError(400, 'ID do pedido deve ser um número inteiro positivo válido');
    }

    if (!motoboyId || typeof motoboyId !== 'number') {
      logger.warn(`ID do motoboy inválido: ${motoboyId}`);
      throw new ApiError(400, 'ID do motoboy deve ser um número');
    }

    const result = await orderService.assignMotoboyToOrder(restaurantId, orderId, motoboyId);

    res
      .status(200)
      .json({ message: 'Motoboy atribuído com sucesso ao pedido' });
  } catch (error) {
    next(error);
  }
};