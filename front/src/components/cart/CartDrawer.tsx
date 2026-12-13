import React, { useEffect } from "react";
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  DrawerClose,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useNavigate } from "react-router-dom";

export default function CartDrawer({ authenticated }: { authenticated?: boolean }) {
  const navigate = useNavigate();
  const { lines, updateQty, remove, clear, totalCents } = useCart();

  // total de itens no carrinho
  const cartCount = lines.reduce((sum, l) => sum + l.quantity, 0);

  return (
    <Drawer shouldScaleBackground>
      <DrawerTrigger asChild>
        <Button
          variant="hero"
          size="sm"
          aria-label="Abrir carrinho"
        >
          <ShoppingCart className="h-4 w-4" />
          <span>Carrinho{cartCount > 0 ? ` (${cartCount})` : ""}</span>
        </Button>
      </DrawerTrigger>

      <DrawerContent className="max-h-[85vh]">
        <div className="mx-auto w-full max-w-2xl">
          <DrawerHeader>
            <DrawerTitle className="text-xl">Seu carrinho</DrawerTitle>
          </DrawerHeader>

          <div className="px-4 pb-4 space-y-4 overflow-y-auto max-h-[50vh]">
            {lines.length === 0 ? (
              <p className="text-muted-foreground">
                Seu carrinho está vazio. Explore o cardápio e adicione itens deliciosos!
              </p>
            ) : (
              <ul className="divide-y rounded-md border bg-card">
                {lines.map((line) => (
                  <li key={line.item.id} className="p-3 flex items-center gap-3">
                    <img
                      src={`${import.meta.env.VITE_STORAGE_BASE_URL}${line.item.file_path}`}
                      alt={`Foto de ${line.item.name}`}
                      loading="lazy"
                      className="h-12 w-12 rounded object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{line.item.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {(line.item.price / 1).toLocaleString("pt-BR", {
                          style: "currency",
                          currency: "BRL",
                        })}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        aria-label={`Diminuir ${line.item.name}`}
                        onClick={() =>
                          updateQty(line.item.id, Math.max(1, line.quantity - 1))
                        }
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-6 text-center tabular-nums">
                        {line.quantity}
                      </span>
                      <Button
                        variant="outline"
                        size="icon"
                        aria-label={`Aumentar ${line.item.name}`}
                        onClick={() => updateQty(line.item.id, line.quantity + 1)}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Remover ${line.item.name}`}
                        onClick={() => remove(line.item.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <DrawerFooter className="border-t">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Total</span>
              <span className="text-lg font-semibold">
                {(totalCents / 1).toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })}
              </span>
            </div>

            <div className="flex gap-2">
              <DrawerClose asChild>
                <Button
                  className="flex-1"
                  onClick={() => authenticated ? navigate("/checkout") : navigate("/auth")}
                  disabled={lines.length === 0}
                >
                  Finalizar pedido
                </Button>
              </DrawerClose>
              <DrawerClose asChild>
                <Button variant="secondary" onClick={() => navigate("/#menu")}>
                  Ver cardápio
                </Button>
              </DrawerClose>
            </div>

            {lines.length > 0 && (
              <DrawerClose asChild>
                <Button variant="ghost" onClick={clear} aria-label="Esvaziar carrinho">
                  Esvaziar carrinho
                </Button>
              </DrawerClose>
            )}
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
