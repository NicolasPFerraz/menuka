import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const steps = [
  { key: "confirmed", label: "Pedido confirmado" },
  { key: "preparing", label: "Pedido em preparo" },
  { key: "ready", label: "Pedido pronto" },
  { key: "out_for_delivery", label: "Saiu para entrega" },
  { key: "delivered", label: "Entregue" },
] as const;

interface OrderTracked {
  status: string;
  order_code: string;
  delivery_type: "delivery" | "pickup";
  delivery_address?: string;
  total: number;
  items: {
    order_id: number;
    product_id: number;
    quantity: number;
    price: number;
    name: string;
  }[];
  created_at: string;
}

export default function TrackOrder() {
  const navigate = useNavigate();
  const params = useParams();
  const [idInput, setIdInput] = useState(params.order_code || "");
  const [order, setOrder] = useState<OrderTracked | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = "Rastrear Pedido — Sabor Express";
  }, []);

  const getOrderStatus = async () => {
    if (!idInput) return;
    try {
      setLoading(true);
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/order/track/${idInput}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Erro ao rastrear pedido");

      setOrder(data);
      console.log("Pedido rastreado:", data);
    } catch (err) {
      console.error("Erro ao rastrear entrega:", err);
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  // primeira requisição + atualização a cada 3s
  useEffect(() => {
    if (!idInput) return;
    getOrderStatus();
    const interval = setInterval(getOrderStatus, 3000);
    return () => clearInterval(interval);
  }, [idInput]);

  const currentIdx = order ? steps.findIndex((s) => s.key === order.status) : -1;

  // 💬 Se não houver código digitado, mostra o campo
  if (!idInput) {
    return (
      <section className="container py-10">
        <h1 className="text-3xl font-bold mb-6">Acompanhar Pedido</h1>

        <div className="max-w-md space-y-3">
          <p className="text-muted-foreground">
            Digite o código do seu pedido para acompanhar.
          </p>
          <div className="flex gap-2">
            <Input
              value={idInput}
              onChange={(e) => setIdInput(e.target.value.toUpperCase())}
              placeholder="Ex: 1A2B3C4D"
            />
            <Button onClick={getOrderStatus} disabled={!idInput || loading}>
              {loading ? "Carregando..." : "Rastrear"}
            </Button>
          </div>
        </div>
      </section>
    );
  }

  // 🧾 Exibe o acompanhamento do pedido
  return (
    <section className="container py-10">
      <h1 className="text-3xl font-bold mb-6">Acompanhar Pedido</h1>

      {loading && !order ? (
        <p className="text-muted-foreground">Carregando pedido...</p>
      ) : !order ? (
        <p className="text-red-500">Pedido não encontrado.</p>
      ) : (
        <div className="max-w-2xl space-y-6">
          <div className="rounded-lg border p-4">
            <p className="font-medium">
              Pedido #{order.order_code} •{" "}
              {new Date(order.created_at).toLocaleString("pt-BR")}
            </p>
            <p className="text-sm text-muted-foreground">
              {order.delivery_type === "pickup"
                ? "Retirada no balcão"
                : `Entrega: ${order.delivery_address}`}
            </p>
          </div>

          <ol className="space-y-3">
            {steps.map((s, idx) => (
              <li
                key={s.key}
                className={`border-l-4 pl-3 py-2 ${idx <= currentIdx ? "border-primary" : "border-muted"
                  }`}
              >
                <span
                  className={
                    idx <= currentIdx ? "font-semibold" : "text-muted-foreground"
                  }
                >
                  {s.label}
                </span>
              </li>
            ))}
          </ol>

          <div className="rounded-lg border p-4">
            <h2 className="font-semibold mb-2">Itens</h2>
            <ul className="text-sm space-y-1">
              {order.items.map((l, idx) => (
                <li key={idx} className="flex justify-between">
                  <span>
                    {l.quantity}x {l.name}
                  </span>
                  <span>
                    {(l.price * l.quantity).toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })}
                  </span>
                </li>
              ))}
            </ul>
            <div className="flex justify-between font-semibold mt-3">
              <span>Total</span>
              <span>
                {order.total.toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })}
              </span>
            </div>
          </div>

          <div className="flex gap-2">
            <Button asChild variant="outline">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Olá! Meu pedido #${order.order_code} está em qual etapa?`
                )}`}
                target="_blank"
                rel="noreferrer"
              >
                Falar com o restaurante (WhatsApp)
              </a>
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
