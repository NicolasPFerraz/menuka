import logger from "../../utils/logger.js";

export async function generateUploadPath(restaurantId: number, fileName: string) {
  const filePath = `menus/${restaurantId}/${Date.now()}-${fileName}`;

  logger.info(`Gerando filePath para: ${filePath}`);

  return { filePath };
}
