import type { Request, Response, NextFunction } from 'express';
import * as orderService from '../../services/userServices/orderService.js';
import * as restaurantService from '../../services/userServices/restaurantService.js';
import { isOrderInput } from '../../types/isOrderInput.js';
import { ApiError } from '../../middlewares/errorHandler.js';
import logger from '../../utils/logger.js';

export const handleCreateOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const orderInput = {
      ...req.body,
      restaurant_id: req.restaurantId,
      customer_id: req.customerId,
    };

    logger.info(`Tentativa de criação de pedido para o cliente ${req.customerId} no restaurante ${req.restaurantId}`);

    if (!isOrderInput(orderInput)) {
      throw new ApiError(400, 'Dados inválidos para criar o pedido');
    }

    // Aqui o TS já sabe que orderInput é OrderInput
    const result = await orderService.processNewOrder(orderInput);

    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

export const handleCalculateDeliveryFee = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { restaurantId, customerId } = req;
    const restaurantAddress = await restaurantService.getRestaurantAddress(restaurantId);
    const { address } = req.body;

    logger.info(`Calculando taxa de entrega para o cliente ${customerId} no restaurante ${restaurantId}`);

    if (typeof address !== 'string' || address.length === 0) {
      throw new ApiError(400, 'Endereço é obrigatório');
    }

    const customerAddress = address;
    const { deliveryFee, quoteId } = await orderService.generateDeliveryQuote(restaurantId, customerId, customerAddress, restaurantAddress);
    res.status(200).json({ deliveryFee, quoteId });
  } catch (error) {
    next(error);
  }
};

export const handleTrackOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { orderCode } = req.params;
    const { customerId } = req;
    const customerIdNumber = Number(customerId);

    logger.info(`Rastreando pedido ${orderCode} para o cliente ${customerId}`);

    if (!orderCode || isNaN(customerIdNumber)) {
      throw new ApiError(400, 'Código do pedido ou ID do cliente inválido');
    }

    const order = await orderService.retrieveOrderTracking(orderCode, customerIdNumber);
    if (!order) {
      throw new ApiError(404, 'Pedido não encontrado');
    }

    res.status(200).json(order);
  } catch (error) {
    next(error);
  }
};