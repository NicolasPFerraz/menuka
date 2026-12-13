import db from '../../client.js';
import logger from '../../../utils/logger.js';

export const findUnique = (username: string) => {
  logger.info(`Buscando administrador com username: ${username}`);
  return db.admins.findUnique({ 
    where: {
      username
    }
  })
}