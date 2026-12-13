import winston from "winston";

const isProduction = process.env.NODE_ENV === "production";

// Define nível de log por ambiente
const level = isProduction ? "warn" : "debug";

// Formato comum: timestamp + json (produção)
const baseFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.json()
);

// Formato colorido e legível (desenvolvimento)
const devFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    const metaString = Object.keys(meta).length ? JSON.stringify(meta) : '';
    return `[${timestamp}] ${level}: ${message} ${metaString}`;
  })
);

const logger = winston.createLogger({
  level,
  format: isProduction ? baseFormat : devFormat,
  transports: [
    new winston.transports.Console()
  ],
});

export default logger;
