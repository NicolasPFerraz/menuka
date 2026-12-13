import * as motoboyRepository from '../../db/repositories/adminRepositories/motoboyRepository.js';
import formatPhone from '../../utils/formatPhone.js';
import logger from '../../utils/logger.js';

export const addNewMotoboy = async (
  restaurantId: number,
  motoboyData: {
    name: string;
    phone: string;
  }) => {
  
  logger.info(`Adicionando novo motoboy para o restaurante: ${restaurantId}`);
  const formattedPhone = formatPhone(motoboyData.phone);
  const { name, phone } = { name: motoboyData.name, phone: formattedPhone };

  // Call the repository function to add the new motoboy
  const newMotoboy = await motoboyRepository.createMotoboy(restaurantId, { name, phone });
  return newMotoboy;
};

export const updateMotoboyAvailability = async (
  motoboyData: {
    restaurant_id: number;
    motoboy_id: number;
    isAvailable: boolean;
  }) => {

  logger.info(`Atualizando disponibilidade do motoboy: ${motoboyData.motoboy_id} para o restaurante: ${motoboyData.restaurant_id}`);
  const updatedMotoboy = await motoboyRepository.updateMotoboyAvailability(motoboyData.motoboy_id, motoboyData.isAvailable);
  return updatedMotoboy;
};

export const getAllMotoboys = async (restaurantId: number) => {
  logger.info(`Buscando todos os motoboys para o restaurante: ${restaurantId}`);
  const motoboys = await motoboyRepository.getAllMotoboys(restaurantId);
  return motoboys;
};

export const deleteMotoboy = async (restaurantId: number, motoboyId: number) => {
  logger.info(`Removendo motoboy ${motoboyId} do restaurante ${restaurantId}`);
  await motoboyRepository.deleteMotoboy(restaurantId, motoboyId);
};
