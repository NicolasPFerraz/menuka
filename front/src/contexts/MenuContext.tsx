import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { MenuItem } from "@/types";

import pizza from "@/assets/menu-pizza.jpg";
import burger from "@/assets/menu-burger.jpg";
import pasta from "@/assets/menu-pasta.jpg";
import salad from "@/assets/menu-salad.jpg";
import sushi from "@/assets/menu-sushi.jpg";
import dessert from "@/assets/menu-dessert.jpg";

const STORAGE_KEY = "sx_menu_items_v1";

const seed: MenuItem[] = [
  { id: "pizza", name: "Pizza Pepperoni", description: "Massa fina, muçarela, pepperoni e manjericão.", price: 4990, file_path: pizza, active: true, available_days: ["Segunda"] },
  { id: "burger", name: "Cheeseburger Premium", description: "200g angus, cheddar duplo, maionese da casa.", price: 3890, file_path: burger, active: true, available_days: ["Terça"] },
  { id: "pasta", name: "Fettuccine Alfredo", description: "Molho cremoso com parmesão e salsinha.", price: 4290, file_path: pasta, active: true, available_days: ["Quarta"] },
  { id: "salad", name: "Caesar com Frango", description: "Alface romana, frango grelhado, croutons.", price: 3190, file_path: salad, active: true, available_days: ["Quinta"] },
  { id: "sushi", name: "Combo Sushi", description: "Nigiris e makis selecionados do chef.", price: 6590, file_path: sushi, active: true, available_days: ["Sexta"] },
  { id: "dessert", name: "Petit Gâteau", description: "Bolo de chocolate com sorvete de creme.", price: 2390, file_path: dessert, active: true, available_days: ["Todos os dias"] },
];

function loadInitial(): MenuItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw) as MenuItem[];
  } catch {
    return seed;
  }
}

function save(items: MenuItem[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

interface MenuContextValue {
  items: MenuItem[];
  setItems: React.Dispatch<React.SetStateAction<MenuItem[]>>;
  addItem: (item: Omit<MenuItem, "id">) => void;
  updateItem: (id: string, patch: Partial<MenuItem>) => void;
  deleteItem: (id: string) => void;
}

const MenuContext = createContext<MenuContextValue | null>(null);

export const MenuProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<MenuItem[]>(loadInitial);

  useEffect(() => {
    save(items);
  }, [items]);

  const value = useMemo<MenuContextValue>(() => ({
    items,
    setItems,
    addItem: (item) => {
      const id = item.name.toLowerCase().replace(/\s+/g, "-") + "-" + Math.random().toString(36).slice(2, 6);
      setItems((prev) => [...prev, { ...item, id }]);
    },
    updateItem: (id, patch) => setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it))),
    deleteItem: (id) => setItems((prev) => prev.filter((it) => it.id !== id)),
  }), [items]);

  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>;
};

export function useMenu() {
  const ctx = useContext(MenuContext);
  if (!ctx) throw new Error("useMenu must be used within MenuProvider");
  return ctx;
}
