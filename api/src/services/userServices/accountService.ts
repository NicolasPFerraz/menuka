import * as customerRepository from '../../db/repositories/userRepositories/customerRepository.js';
import { ApiError } from '../../middlewares/errorHandler.js';
import bcrypt from 'bcrypt';
import formatPhone from '../../utils/formatPhone.js';
import logger from '../../utils/logger.js';

const validatePasswordStrength = (password: string) => {
  if (password.length < 6) {
    logger.warn('Senha fornecida é muito fraca, deve ter pelo menos 6 caracteres');
    throw new ApiError(400, 'A senha deve ter pelo menos 6 caracteres');
  }
};

const hashCustomerPassword = (password: string): Promise<string> => {
  logger.info('Gerando hash de senha...');
  return bcrypt.hash(password, 10);
};

export const registerCustomerAccount =
  async (restaurant_id: number, phone: string, name: string, password: string): Promise<{ id: number }> => {
    logger.info(`Iniciando processo de criação de conta para o telefone: ${phone}`);
    validatePasswordStrength(password);
    const hash = await hashCustomerPassword(password);
    
    const formattedPhone = formatPhone(phone);
    logger.info(`Telefone formatado: ${formattedPhone}`);

    const existingCustomer = await customerRepository.findCustomerByPhone(formattedPhone);

    if (existingCustomer) {
      logger.warn(`Tentativa de criar conta com telefone já existente: ${formattedPhone}`);
      throw new ApiError(409, 'Número de telefone já em uso');
    }

    logger.info(`Criando novo cliente no banco de dados...`);
    const newCustomer = await customerRepository.createCustomerEntry(restaurant_id, formattedPhone, name, hash);

    if (newCustomer) {
      logger.info(`Cliente criado com sucesso com ID: ${newCustomer.id}`);
      return { id: newCustomer.id };
    }

    logger.error('Falha ao criar a conta do cliente no repositório.');
    throw new ApiError(500, 'Falha ao criar a conta');
  };
