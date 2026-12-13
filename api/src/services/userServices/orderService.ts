import type { OrderInput } from '../../constants/order.js';
import * as orderRepository from '../../db/repositories/userRepositories/orderRepository.js';
import * as deliveryRepository from '../../db/repositories/userRepositories/deliveryRepository.js';
import * as productRepository from '../../db/repositories/userRepositories/productRepository.js';
import * as customerRepository from '../../db/repositories/userRepositories/customerRepository.js';
import * as restaurantRepository from '../../db/repositories/userRepositories/restaurantRepository.js';
import { ApiError } from '../../middlewares/errorHandler.js';
import { v4 as uuidv4 } from 'uuid';
import logger from '../../utils/logger.js';

// --------------------
// Tipagens auxiliares
// --------------------
interface DeliveryFeeParams {
  base_fee: number;
  price_per_km: number;
  min_fee: number;
  max_distance_km: number;
  distanceKm: number;
}

interface Coords {
  lat: number;
  lng: number;
}

// --------------------
// Função auxiliar: gerar código curto
// --------------------
const generateOrderCode = (): string => {
  const uuid = uuidv4();
  const orderCode = uuid.replace(/-/g, '').slice(0, 8).toUpperCase();
  logger.info(`Código de pedido gerado: ${orderCode}`);
  return orderCode;
};

// --------------------
// Criar novo pedido
// --------------------
export const processNewOrder = async (orderData: OrderInput) => {
  logger.info(`Iniciando processamento de novo pedido para o restaurante ${orderData.restaurant_id} e cliente ${orderData.customer_id}`);
  let deliveryFee = 0;

  // 1. Validação de entrega
  if (orderData.delivery_type === 'delivery') {
    if (!orderData.delivery_address?.trim()) {
      throw new ApiError(400, 'Endereço é obrigatório para entrega');
    }

    if (!orderData.delivery_quote_id) {
      throw new ApiError(400, 'ID da cotação de entrega é obrigatório');
    }

    logger.info(`Verificando cotação de entrega ID: ${orderData.delivery_quote_id}`);
    const quote = await deliveryRepository.getValidQuoteById(orderData.delivery_quote_id);
    if (!quote) {
      throw new ApiError(400, 'Cotação de entrega inválida ou expirada. Tente novamente');
    }

    deliveryFee = Number(quote.delivery_fee);
    logger.info(`Taxa de entrega aplicada: ${deliveryFee}`);
  }

  // 2. Buscar produtos e calcular total
  const productIds = orderData.order_items.map((item) => item.product_id);
  logger.info(`Buscando produtos com IDs: ${productIds.join(', ')}`);
  const items = await productRepository.getProductsByIds(productIds);

  if (items.length !== orderData.order_items.length) {
    logger.warn('Alguns produtos não foram encontrados.');
    throw new ApiError(400, 'Alguns produtos não foram encontrados');
  }

  const subtotal = items.reduce((acc, product) => {
    const item = orderData.order_items.find((i) => i.product_id === product.id);
    const quantity = item?.quantity ?? 1;
    return acc + Number(product.price) * quantity;
  }, 0);

  const total = subtotal + deliveryFee;
  logger.info(`Subtotal: ${subtotal}, Taxa de entrega: ${deliveryFee}, Total: ${total}`);

  // 3. Criar pedido no banco
  const orderCode = generateOrderCode();

  logger.info(`Criando pedido no banco de dados com código: ${orderCode}`);
  const result = await orderRepository.createOrderEntry(
    { ...orderData, delivery_fee: deliveryFee },
    total,
    orderCode
  );

  if (!result) {
    logger.warn('Falha ao criar pedido no repositório.');
    throw new ApiError(500, 'Erro interno do servidor ao criar pedido');
  }

  logger.info(`Pedido criado com sucesso! Código: ${result.order_code}`);
  return { message: 'Pedido criado com sucesso!', order_code: result.order_code };
};
// --------------------
// Rastrear pedido
// --------------------
export const retrieveOrderTracking = async (orderCode: string, customerId: number) => {
  logger.info(`Rastreando pedido ${orderCode} para o cliente ${customerId}`);
  const order = await orderRepository.findOrderByCodeAndCustomerId(orderCode, customerId);

  if (!order) {
    logger.warn(`Pedido ${orderCode} não encontrado para o cliente ${customerId}`);
    throw new ApiError(404, "Pedido não encontrado");
  }

  // order.order_items já foi normalizado no repository
  return {
    status: order.status ?? "confirmed",
    order_code: order.order_code,
    delivery_type: (order.delivery_type as "delivery" | "pickup") ?? "delivery",
    delivery_address: order.delivery_address ?? null,
    total: order.total ?? 0,
    items: order.order_items.map((it: any) => ({
      order_id: it.order_id,
      product_id: it.product_id,
      quantity: it.quantity,
      price: it.price ?? 0,
      name: it.name ?? "Produto",
    })),
    created_at: order.created_at,
  };
};

// --------------------
// Obter coordenadas via Radar.io
// --------------------
const fetchCoordinatesFromAddress = async (address: string): Promise<Coords> => {
  logger.info(`Buscando coordenadas para o endereço: ${address}`);
  const url = `https://api.radar.io/v1/geocode/forward?query=${encodeURIComponent(address)}&layers=address`;

  const res = await fetch(url, {
    headers: { Authorization: process.env.RADAR_SECRET_KEY! },
  });

  if (!res.ok) {
    logger.error(`Falha ao buscar coordenadas para o endereço: ${address}. Status: ${res.status}`);
    throw new ApiError(500, 'Falha ao buscar coordenadas para o cliente');
  }

  const data = await res.json();
  const coords = data.addresses?.[0]?.geometry?.coordinates;

  if (!coords) {
    logger.error(`Coordenadas inválidas ou não encontradas para o endereço: ${address}`);
    throw new ApiError(400, 'Endereço inválido ou não encontrado');
  }

  logger.info(`Coordenadas encontradas para ${address}: Lat ${coords[1]}, Lng ${coords[0]}`);
  return { lat: coords[1], lng: coords[0] };
};

// --------------------
// Calcular distância entre 2 pontos
// --------------------
const calculateRouteDistance = async (
  origin: Coords,
  destination: Coords
): Promise<{ distanceKm: number; timeMin: number }> => {
  logger.info(`Calculando distância entre origem (${origin.lat},${origin.lng}) e destino (${destination.lat},${destination.lng})`);
  const url = `https://api.radar.io/v1/route/distance?origin=${origin.lat},${origin.lng}&destination=${destination.lat},${destination.lng}&modes=car&units=metric`;

  const res = await fetch(url, {
    headers: { Authorization: process.env.RADAR_SECRET_KEY! },
  });

  if (!res.ok) {
    logger.error(`Falha ao buscar distância. Status: ${res.status}`);
    throw new ApiError(500, 'Falha ao calcular distância');
  }

  const data = await res.json();
  const carDistance = data?.routes?.car;

  if (!carDistance) {
    logger.warn('Dados de rota inválidos ou não encontrados.');
    throw new ApiError(400, 'Dados de rota inválidos');
  }

  const distanceKm = carDistance.distance.value / 1000;
  const timeMin = carDistance.duration.value / 60;
  logger.info(`Distância calculada: ${distanceKm} km, Tempo: ${timeMin} min`);
  return {
    distanceKm,
    timeMin,
  };
};

// --------------------
// Calcular taxa de entrega
// --------------------
const calculateFinalDeliveryFee = ({
  base_fee,
  price_per_km,
  min_fee,
  max_distance_km,
  distanceKm,
}: DeliveryFeeParams) => {
  logger.info(`Calculando taxa de entrega final para distância: ${distanceKm} km`);
  if (distanceKm > max_distance_km) {
    logger.warn(`Distância (${distanceKm} km) excede a distância máxima permitida (${max_distance_km} km).`);
    return null;
  }
  const fee = Math.max(min_fee, base_fee + distanceKm * price_per_km);
  const finalFee = Number(fee.toFixed(2));
  logger.info(`Taxa de entrega calculada: ${finalFee}`);
  return finalFee;
};

// --------------------
// Gerar orçamento de entrega
// --------------------
export const generateDeliveryQuote = async (
  restaurantId: number,
  customerId: number | undefined,
  customerAddress: string,
  restaurantAddress: string
) => {
  logger.info(`Gerando orçamento de entrega para o cliente ${customerId} no restaurante ${restaurantId} para o endereço: ${customerAddress}`);
  // 1. Validação de cliente
  if (customerId === undefined || customerId === null) {
    throw new ApiError(400, 'ID do cliente é obrigatório para calcular a taxa de entrega');
  }

  const customerInfo = await customerRepository.findCustomerById(customerId);
  const config = await orderRepository.fetchDeliveryConfig(restaurantId);

  // 2. Verifica configuração do restaurante
  if (
    !config?.latitude ||
    !config?.longitude ||
    !config?.base_fee ||
    !config?.price_per_km ||
    !config?.min_fee ||
    !config?.max_distance_km
  ) {
    logger.error(`Restaurante ${restaurantId} está com configurações de entrega incompletas.`);
    throw new ApiError(500, 'Configuração de entrega não está totalmente definida para este restaurante');
  }

  // 3. Verifica cliente
  if (!customerInfo) {
    throw new ApiError(404, 'Cliente não encontrado ou inativo');
  }

  // 4. Coordenadas
  let customerCoords: Coords;
  const restaurantCoords: Coords = {
    lat: Number(config.latitude),
    lng: Number(config.longitude),
  };

  if (
    customerInfo.address === customerAddress &&
    customerInfo.latitude &&
    customerInfo.longitude
  ) {
    logger.info(`Usando coordenadas de cliente existentes para ${customerAddress}`);
    customerCoords = {
      lat: Number(customerInfo.latitude),
      lng: Number(customerInfo.longitude),
    };
  } else {
    logger.info(`Buscando novas coordenadas para o endereço do cliente: ${customerAddress}`);
    const temp = await fetchCoordinatesFromAddress(customerAddress);
    customerCoords = { lat: temp.lat, lng: temp.lng };

    logger.info(`Atualizando endereço e coordenadas do cliente ${customerId} no banco de dados.`);
    await customerRepository.updateCustomerLocation(
      customerId,
      customerAddress,
      customerCoords.lat,
      customerCoords.lng
    );
  }

  // 5. Calcular distância
  const { distanceKm } = await calculateRouteDistance(customerCoords, restaurantCoords);

  // 6. Calcular taxa
  const deliveryFee = calculateFinalDeliveryFee({
    base_fee: Number(config.base_fee),
    price_per_km: Number(config.price_per_km),
    min_fee: Number(config.min_fee),
    max_distance_km: Number(config.max_distance_km),
    distanceKm,
  });

  if (deliveryFee === null) {
    logger.warn(`Endereço de entrega (${customerAddress}) fora do raio de cobertura.`);
    throw new ApiError(400, 'Endereço de entrega está fora do raio de cobertura');
  }

  // 7. Criar cotação
  logger.info(`Criando cotação de entrega para o restaurante ${restaurantId} com taxa: ${deliveryFee}`);
  const quote = await deliveryRepository.createDeliveryQuote(
    restaurantId,
    customerAddress,
    deliveryFee,
    distanceKm
  );

  logger.info(`Cotação de entrega criada com ID: ${quote.id}`);
  return {
    quoteId: quote.id,
    deliveryFee,
    distanceKm,
    expiresAt: quote.expires_at,
  };
};
