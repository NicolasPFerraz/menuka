import * as customerRepository from "../../db/repositories/userRepositories/customerRepository.js";
import { ApiError } from "../../middlewares/errorHandler.js";
import bcrypt from 'bcrypt';
import formatPhone from "../../utils/formatPhone.js";
import logger from "../../utils/logger.js";

export const authenticateUserLogin = async (phone: string, password: string) => {
  const formattedPhone = formatPhone(phone);
  logger.info(`Tentativa de autenticação para o telefone: ${formattedPhone}`);

  const user = await customerRepository.findCustomerByPhone(formattedPhone);

  if (!user) {
    logger.warn(`Usuário não encontrado para o telefone: ${formattedPhone}`);
    throw new ApiError(401, 'Telefone ou senha inválidos');
  }

  // Check if password is valid
  const isPasswordValid = await bcrypt.compare(password, user.password_hash);

  if (!isPasswordValid) {
    logger.warn(`Senha inválida para o usuário: ${formattedPhone}`);
    throw new ApiError(401, 'Telefone ou senha inválidos');
  }

  logger.info(`Autenticação bem-sucedida para o usuário: ${formattedPhone}`);
  return { id: user.id };
};
