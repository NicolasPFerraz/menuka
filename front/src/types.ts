export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number; // cents
  file_path: string;
  active: boolean;
  available_days?: string[]; // optional, e.g. ["Segunda", "Terça", etc.]
};

// types.ts
export interface CartLine {
  item: MenuItem;
  quantity: number;
}

export type OrderStatus =
  | "confirmed"
  | "preparing"
  | "ready"
  | "out_for_delivery"
  | "done"
  | "cancelled";

export const validStatuses: OrderStatus[] = ['confirmed', 'preparing', 'ready', 'out_for_delivery', 'done', 'cancelled'];

export type DeliveryMethod = "RETIRADA" | "ENTREGA";

export type CustomerInfo = {
  phone: string; // WhatsApp
  address?: string;
  reference?: string;
};

export interface Order {
  payment_method: PaymentMethods;
  delivery_type: 'pickup' | 'delivery';
  delivery_address?: string;
  delivery_quote_id?: number;
  order_items: Array<{
    product_id: number;
    quantity: number;
  }>;
}

export type PaymentMethods = 'card' | 'pix' | 'cash';

export type Driver = {
  id: string;
  name: string;
  phone: string;
  active: boolean;
};
