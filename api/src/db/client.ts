import { PrismaClient, Prisma } from "@prisma/client";

(Prisma.Decimal.prototype as any).toJSON = function () {
  return this.toNumber();
};

// Cria a instância do Prisma
const db = new PrismaClient();

export default db;