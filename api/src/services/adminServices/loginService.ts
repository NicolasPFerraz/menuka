import * as adminRepository from '../../db/repositories/adminRepositories/adminRepository.js';
import { ApiError } from '../../middlewares/errorHandler.js';
import bcrypt from 'bcrypt';
import logger from '../../utils/logger.js';

export const loginAdmin = async (restaurantId: number, username: string, password: string) => {
  logger.info(`Buscando administrador: ${username} para o restaurante ID: ${restaurantId}`);
  const admin = await adminRepository.findUnique(username);

  if (!admin || admin.restaurant_id !== restaurantId) {
    logger.warn(`Administrador não encontrado: ${username} para o restaurante ID: ${restaurantId}`);
    throw new ApiError(404, 'Administrador não encontrado');
  }

  const isPasswordValid = await bcrypt.compare(password, admin.password_hash);

  if (!isPasswordValid) {
    logger.warn(`Senha incorreta para o administrador: ${username}`);
    throw new ApiError(401, 'Senha incorreta');
  }

  logger.info(`Login bem-sucedido para o administrador: ${username}`);
  return { id: admin.id };
};