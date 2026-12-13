import jwt from 'jsonwebtoken';
import { ApiError } from '../../middlewares/errorHandler.js';
import logger from '../../utils/logger.js';

const JWT_SECRET = process.env.JWT_SECRET;

const genToken = (customerId: number): string => {
  if (!JWT_SECRET) {
    logger.error("JWT_SECRET is not defined in the environment variables");
    throw new ApiError(500, "Not able to generate token. Please try again later.");
  }
  const token = jwt.sign({ customerId }, JWT_SECRET, { expiresIn: '7d' });
  return token;
}

export default genToken;