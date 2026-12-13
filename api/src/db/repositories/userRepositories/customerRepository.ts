import db from '../../client.js';
import logger from '../../../utils/logger.js';

export const findCustomerByPhone = (phone: string) => {
  logger.info(`Buscando cliente com telefone: ${phone}`);
  return db.customers.findUnique({
    where: {
      phone,
    },
  });
};

export const findCustomerById = (id: number) => {
  logger.info(`Buscando cliente com ID: ${id}`);
  return db.customers.findUnique({
    where: {
      id
    },
  });
};

export const findAddressByCustomerId = (customerId: number) => {
  logger.info(`Buscando endereço do cliente com ID: ${customerId}`);
  return db.customers.findUnique({
    where: {
      id: customerId
    },
    select: {
      address: true
    }
  });
};

export const createCustomerEntry = (restaurant_id: number, phone: string, name: string, hash: string) => {
  logger.info(`Criando cliente com telefone: ${phone}`);
  return db.customers.create({
    data: {
      restaurant_id, phone, name, password_hash: hash
    },
  });
};

export const updateCustomerLocation = (customerId: number, customerAddress: string, lat: number, lon: number) => {
  logger.info(`Atualizando endereço e localização do cliente com ID: ${customerId}`);
  return db.customers.update({
    where: {
      id: customerId
    },
    data: {
      address: customerAddress,
      latitude: lat,
      longitude: lon
    }
  });
};

