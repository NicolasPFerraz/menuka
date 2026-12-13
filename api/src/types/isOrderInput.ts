import type { OrderInput } from '../constants/order.js';

// Ele ensina o TypeScript que, se essa função retornar true, então o parâmetro obj é garantidamente do tipo OrderInput.
// Ou seja: ele refina o tipo.
export const isOrderInput = (obj: any): obj is OrderInput => {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    typeof obj.restaurant_id === 'number' &&
    typeof obj.customer_id === 'number' &&
    (
      obj.payment_method === 'card' ||
      obj.payment_method === 'pix' ||
      obj.payment_method === 'cash'
    ) &&
    (
      obj.delivery_type === 'pickup' || 
      obj.delivery_type === 'delivery'
    ) &&
    (
      typeof obj.delivery_quote_id === 'number' || 
      obj.delivery_quote_id === null
    ) &&
    obj.order_items.every(
      (item: any) => {
        return (
          typeof item.product_id === 'number' &&
          typeof item.quantity === 'number' &&
          item.quantity > 0
        )
      }
    )
  )
}