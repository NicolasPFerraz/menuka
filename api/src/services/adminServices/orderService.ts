import * as orderRepository from '../../db/repositories/adminRepositories/orderRepository.js';
import { validStatuses } from '../../constants/order.js';
import { ApiError } from '../../middlewares/errorHandler.js';
import logger from '../../utils/logger.js';

export const fetchOrders = async (restaurantId: number) => {
  logger.info(`Buscando todos os pedidos para o restaurante: ${restaurantId}`);
  const orders = await orderRepository.findAllOrders(restaurantId);

  if (!orders || orders.length === 0) {
    logger.info(`Nenhum pedido encontrado para o restaurante: ${restaurantId}`);
    return { message: 'Nenhum pedido encontrado' };
  }

  return orders;
};

export const updateOrderStatus = async (restaurantId: number, orderId: number, newStatus: string) => {
  logger.info(`Buscando pedido ${orderId} para atualização de status no restaurante ${restaurantId}`);
  const order = await orderRepository.findOrderById(restaurantId, orderId);

  if (!order || Object.keys(order).length === 0) {
    logger.error(`Pedido ${orderId} não encontrado para o restaurante ${restaurantId}`);
    throw new ApiError(404, 'Pedido não encontrado');
  }

  if (order.status === newStatus) {
    logger.warn(`Tentativa de atualizar o pedido ${orderId} para o mesmo status: ${newStatus}`);
    throw new ApiError(400, 'O novo status deve ser diferente do status atual');
  }

  if (order.motoboy_id && (newStatus === validStatuses[2] || newStatus === validStatuses[1])) {
    await orderRepository.deleteOrderMotoboy(restaurantId, orderId);
    logger.info(`Motoboy removido do pedido ${orderId} devido à mudança de status para ${newStatus}`);
  }

  // order is done or cancelled, status cannot be updated
  if (order.status === validStatuses[4] || order.status === validStatuses[5]) {
    logger.warn(`Tentativa de atualizar pedido ${orderId} já finalizado ou cancelado. Status atual: ${order.status}`);
    throw new ApiError(400, 'Pedido já finalizado ou cancelado, o status não pode ser atualizado');
  }

  logger.info(`Atualizando status do pedido ${orderId} para ${newStatus}`);
  const result = await orderRepository.updateOrderStatus(restaurantId, orderId, newStatus);

  if (!result) {
    logger.error(`Falha ao atualizar o status do pedido ${orderId}`);
    throw new ApiError(500, 'Falha ao atualizar o status do pedido');
  }

  logger.info(`Status do pedido ${orderId} atualizado com sucesso para ${newStatus}`);
  return result;
};

export const assignMotoboyToOrder = async (restaurantId: number, orderId: number, motoboyId: number) => {
  logger.info(`Buscando pedido ${orderId} para atribuição de motoboy no restaurante ${restaurantId}`);
  const order = await orderRepository.findOrderById(restaurantId, orderId);

  if (!order || Object.keys(order).length === 0) {
    logger.error(`Pedido ${orderId} não encontrado para o restaurante ${restaurantId}`);
    throw new ApiError(404, 'Pedido não encontrado');
  }

  // Verifica se o pedido já está finalizado
  if (order.status === validStatuses[4]) {
    logger.warn(`Tentativa de atribuir motoboy ao pedido ${orderId} já finalizado`);
    throw new ApiError(400, 'Não é possível atribuir motoboy a um pedido finalizado');
  }

  logger.info(`Atribuindo motoboy ${motoboyId} ao pedido ${orderId}`);
  const result = await orderRepository.assignOrderMotoboy(restaurantId, orderId, motoboyId);

  if (!result) {
    logger.error(`Falha ao atribuir motoboy ${motoboyId} ao pedido ${orderId}`);
    throw new ApiError(500, 'Falha ao atribuir motoboy ao pedido');
  }

  logger.info(`Motoboy ${motoboyId} atribuído com sucesso ao pedido ${orderId}`);
  return result;
};