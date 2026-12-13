declare namespace Express {
  export interface Request {
    restaurantId: number;
    customerId?: number;
    adminId?: number;
  }
}
