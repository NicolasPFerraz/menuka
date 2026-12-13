import './env.js'; // ⬅️ carrega dotenv antes de qualquer outro módulo
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import type { CorsOptions } from 'cors';
import router from './routes/router.js';
import { errorMiddleware } from './middlewares/errorHandler.js';

import logger from './utils/logger.js';

const app = express();
const port = process.env.PORT || 3000;
const secretKey = process.env.COOKIE_SECRET || 'secret';

// Middlewares
app.use(express.json());
app.use(cookieParser(secretKey));

// Aceita cookies apenas das origens configuradas para a interface.
const allowedOrigins = (process.env.FRONTEND_ORIGINS || 'http://localhost:8080')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);

const corsOptions: CorsOptions = {
  origin: allowedOrigins,
  credentials: true,
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions)); // Preflight

// Rotas
app.use('/api', router);
app.use(errorMiddleware);

// Inicia o servidor
app.listen(port, () => {
  logger.info(`> Server running on port ${port}`);
  logger.info(`> Environment: ${process.env.NODE_ENV}`);
  logger.info(`> Allowed origins: ${allowedOrigins}`);
});
