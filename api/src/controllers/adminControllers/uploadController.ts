import type { Request, Response, NextFunction } from 'express';
import { generateUploadPath } from '../../services/adminServices/uploadService.js';
import { ApiError } from '../../middlewares/errorHandler.js';
import logger from '../../utils/logger.js';

export async function handleGetUploadUrl(req: Request, res: Response, next: NextFunction) {
  const { fileName } = req.body;
  const { restaurantId } = req;

  logger.info(`Solicitando URL de upload para o arquivo: ${fileName} para o restaurante ${restaurantId}`);

  if (!fileName) {
    throw new ApiError(400, 'Nome do arquivo é obrigatório.');
  }

  try {
    const { filePath } = await generateUploadPath(restaurantId, fileName);
    res.json({ filePath });
  } catch (error) {
    next(error);
  }
}
