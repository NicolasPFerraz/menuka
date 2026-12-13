import * as customerRepository from '../../db/repositories/userRepositories/customerRepository.js';
import { ApiError } from '../../middlewares/errorHandler.js';
import logger from '../../utils/logger.js';

export const getCustomerAddress = async (customerId: number) => {
  try {
    const address = await customerRepository.findAddressByCustomerId(customerId);
    if (!address) {
      logger.warn(`Endereço não encontrado para o cliente: ${customerId}`);
      throw new ApiError(404, 'Endereço não encontrado');
    }
    return address;
  } catch (error) {
    logger.error(`Erro ao buscar endereço para o cliente ${customerId}: ${error}`);
    throw new ApiError(500, 'Erro interno do servidor');
  }
};
