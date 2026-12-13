import React, { createContext, useContext, useState, useEffect } from "react";
import { CartLine, MenuItem } from "@/types";

interface CartContextValue {
  lines: CartLine[];
  add: (item: MenuItem, qty?: number) => void;
  remove: (itemId: string) => void;
  updateQty: (itemId: string, qty: number) => void;
  clear: () => void;
  totalCents: number;
}

const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lines, setLines] = useState<CartLine[]>([]);

  // ➕ Adicionar item
  const add = (item: MenuItem, qty: number = 1) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.item.id === item.id);
      if (existing) {
        return prev.map((l) =>
          l.item.id === item.id ? { ...l, quantity: l.quantity + qty } : l
        );
      }
      return [...prev, { item, quantity: qty }];
    });
  };

  // ❌ Remover item
  const remove = (itemId: string) => {
    setLines((prev) => prev.filter((l) => l.item.id !== itemId));
  };

  // 🔁 Atualizar quantidade
  const updateQty = (itemId: string, qty: number) => {
    setLines((prev) =>
      prev.map((l) =>
        l.item.id === itemId ? { ...l, quantity: Math.max(1, qty) } : l
      )
    );
  };

  // 🧹 Limpar carrinho
  const clear = () => setLines([]);

  // 💰 Calcular total
  const totalCents = lines.reduce((acc, l) => acc + l.item.price * l.quantity, 0);

  const value: CartContextValue = {
    lines,
    add,
    remove,
    updateQty,
    clear,
    totalCents,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
