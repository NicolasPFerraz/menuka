import db from '../../client.js';
import logger from '../../../utils/logger.js';

// Função auxiliar para converter Decimals e aninhar dados
const formatOrder = (order: any) => ({
  ...order,
  total: Number(order.total),
  delivery_fee: order.delivery_fee ? Number(order.delivery_fee) : null,
  customers: order.customers
    ? {
      ...order.customers,
      latitude: order.customers.latitude ? Number(order.customers.latitude) : null,
      longitude: order.customers.longitude ? Number(order.customers.longitude) : null,
    }
    : null,
  motoboys: order.motoboys || null,
});

export const findAllOrders = async (restaurantId: number) => {
  logger.info(`Buscando todos os pedidos para o restaurante: ${restaurantId}`);

  const orders = await db.orders.findMany({
    where: { restaurant_id: restaurantId },
    orderBy: { created_at: 'desc' },
    include: {
      customers: true,
      motoboys: true,
      order_items: {
        include: { products: true },
      },
    },
  });

  return orders.map(formatOrder);
};

export const findOrderById = async (restaurantId: number, orderId: number) => {
  logger.info(`Buscando pedido ${orderId} para o restaurante: ${restaurantId}`);
  const order = await db.orders.findFirst({
    where: {
      id: orderId,
      restaurant_id: restaurantId,
    },
    include: {
      customers: true,
      motoboys: true,
      order_items: {
        include: { products: true },
      },
    },
  });

  return order ? formatOrder(order) : null;
};

export const updateOrderStatus = (restaurantId: number, orderId: number, newStatus: string) => {
  logger.info(`Atualizando status do pedido ${orderId} para ${newStatus} no restaurante ${restaurantId}`);
  return db.orders.update({
    where: { id: orderId, restaurant_id: restaurantId },
    data: { status: newStatus },
  });
};

export const assignOrderMotoboy = (restaurantId: number, orderId: number, motoboyId: number) => {
  logger.info(`Atribuindo motoboy ${motoboyId} ao pedido ${orderId} no restaurante ${restaurantId}`);
  return db.orders.update({
    where: { id: orderId, restaurant_id: restaurantId },
    data: { motoboy_id: motoboyId },
  });
};

export const deleteOrderMotoboy = (restaurantId: number, orderId: number) => {
  logger.info(`Removendo motoboy do pedido ${orderId} no restaurante ${restaurantId}`);
  return db.orders.update({
    where: { id: orderId, restaurant_id: restaurantId },
    data: { motoboy_id: null },
  });
};
