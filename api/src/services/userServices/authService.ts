import jwt from "jsonwebtoken";
import { ApiError } from "../../middlewares/errorHandler.js";
import logger from "../../utils/logger.js";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  logger.error("JWT_SECRET is not defined in environment variables.");
  throw new ApiError(500, "JWT_SECRET is not defined in the environment variables");
}

export const generateToken = (customerId: number): string => {
  const token = jwt.sign({ customerId }, JWT_SECRET, { expiresIn: '7d' });
  return token;
};

export const authenticateToken = (token: string): { customerId: number } => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { customerId: number };
    return decoded;
  } catch (error) {
    logger.error("Invalid token");
    throw new ApiError(401, "Invalid token");
  }
};
