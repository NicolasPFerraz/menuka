export interface OrderInput {
  restaurant_id: number;
  customer_id: number;
  payment_method: 'card' | 'pix' | 'cash';
  delivery_type: 'pickup' | 'delivery';
  delivery_address?: string;
  delivery_quote_id?: number;
  delivery_fee?: number;
  order_items: Array<{
    product_id: number;
    quantity: number;
  }>;
}

export type OrderStatus = 'confirmed' | 'preparing' | 'ready' | 'out_for_delivery' | 'done';

export const validStatuses: OrderStatus[] = ['confirmed', 'preparing', 'ready', 'out_for_delivery', 'done'];
