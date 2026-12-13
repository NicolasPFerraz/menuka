import type { OrderInput } from '../../../constants/order.js';
import db from '../../client.js';
import logger from '../../../utils/logger.js';

export const createOrderEntry = async (orderData: OrderInput, total: number, orderCode: string) => {
  logger.info(`Criando novo pedido com código: ${orderCode} para o restaurante ${orderData.restaurant_id}`);
  const { delivery_quote_id, ...orderDataWithoutQuoteId } = orderData;

  const newOrder = await db.orders.create({
    data : {
      ...orderDataWithoutQuoteId,
      order_code: orderCode,
      total,
      order_items: {
        create: orderData.order_items
      }
    },
    include: { 
      order_items: true
    }
  });

  logger.info(`Pedido ${orderCode} criado com sucesso.`);
  return newOrder;
};

export const fetchDeliveryConfig = async (restaurantId: number) => {
  logger.info(`Buscando configurações de entrega para o restaurante: ${restaurantId}`);
  const config = await db.restaurants.findUnique({
    where: { id: restaurantId }
  });
  
  if (!config) {
    console.warn(`> [DB] Configurações de restaurante não encontradas para o ID: ${restaurantId}`);
    return null;
  }

  return { 
    latitude: config?.latitude,
    longitude: config?.longitude,
    base_fee: config?.base_fee, 
    price_per_km: config?.price_per_km,
    min_fee: config?.min_fee,
    max_distance_km: config?.max_distance_km
  };
};

export const findOrderByCodeAndCustomerId = async (orderCode: string, customerId: number) => {
  logger.info(`Buscando pedido ${orderCode} para o cliente ${customerId}`);
  const order = await db.orders.findFirst({
    where: { order_code: orderCode, customer_id: customerId },
    include: {
      order_items: {
        include: {
          products: {
            select: {
              id: true,
              name: true,
              price: true,
            },
          },
        },
      },
    },
  });

  if (!order) {
    logger.info(`Pedido ${orderCode} não encontrado para o cliente ${customerId}.`);
    return null;
  }

  // transforma Decimal -> Number e normaliza o array de items
  const items = (order.order_items || []).map((it: any) => ({
    order_id: it.order_id,
    product_id: it.product_id,
    quantity: it.quantity,
    // pega o price do produto relacionado (products.price)
    price: it.products ? Number(it.products.price) : null,
    name: it.products ? it.products.name : null,
  }));

  logger.info(`Pedido ${orderCode} encontrado e formatado.`);
  return {
    id: order.id,
    restaurant_id: order.restaurant_id,
    customer_id: order.customer_id,
    status: order.status,
    payment_method: order.payment_method,
    delivery_type: order.delivery_type,
    delivery_address: order.delivery_address,
    motoboy_id: order.motoboy_id,
    created_at: order.created_at,
    order_code: order.order_code,
    delivery_fee: order.delivery_fee ? Number(order.delivery_fee) : null,
    total: Number(order.total),
    order_items: items,
  };
};
