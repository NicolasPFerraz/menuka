import db from '../../client.js';
import logger from '../../../utils/logger.js';

export const createMotoboy =
  async (restaurantId: number, { name, phone }: { name: string, phone: string }) => {
    logger.info(`Criando novo motoboy para o restaurante: ${restaurantId}`);
    return db.motoboys.create({
      data: {
        name,
        phone,
        restaurant_id: restaurantId,
      },
    });
  }

export const getAllMotoboys =
  async (restaurantId: number) => {
    logger.info(`Buscando todos os motoboys do restaurante: ${restaurantId}`);
    return db.motoboys.findMany({
      where: {
        restaurant_id: restaurantId,
      },
      orderBy: {
        name: 'asc',
      },
    });
  }

export const updateMotoboyAvailability =
  async (motoboyId: number, isAvailable: boolean) => {
    logger.info(`Atualizando disponibilidade do motoboy ID: ${motoboyId} para ${isAvailable}`);
    return db.motoboys.update({
      where: {
        id: motoboyId,
      },
      data: {
        active: isAvailable,
      },
    });
  }

export const deleteMotoboy =
  async (restaurantId: number, motoboyId: number) => {
    logger.info(`Deletando motoboy ID: ${motoboyId} do restaurante ID: ${restaurantId}`);
    return db.motoboys.deleteMany({
      where: {
        id: motoboyId,
        restaurant_id: restaurantId,
      },
    });
  }
