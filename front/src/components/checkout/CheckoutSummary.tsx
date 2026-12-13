import { Button } from "@/components/ui/button";

type CartLine = {
  item: {
    id: string;
    name: string;
    price: number;
  };
  quantity: number;
};

type Props = {
  lines: CartLine[];
  deliveryFee: number;
  total: number;
  loading: boolean;
  loadingDelivery?: boolean;
  /** Mostrar os botões de ação (p.ex. Finalizar pedido). Default: true */
  showActions?: boolean;
  /** Indica que os valores são estimativas (rótulo). Default: false */
  showEstimateLabel?: boolean;
  onSubmit: () => void;
};

export function CheckoutSummary({ lines, deliveryFee, total, loading, loadingDelivery = false, showActions = true, showEstimateLabel = false, onSubmit }: Props) {
  return (
    <aside className="rounded-2xl border bg-card shadow-md p-5">
      <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
        🧾 {showEstimateLabel ? "Resumo (Estimativa)" : "Resumo do Pedido"}
      </h2>

      <div className="space-y-3 mb-6">
        {lines.map((l) => (
          <div
            key={l.item.id}
            className="flex justify-between text-sm border-b border-border pb-2"
          >
            <span className="truncate">
              {l.quantity}x {l.item.name}
            </span>
            <span className="font-medium">
              {(l.item.price * l.quantity).toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })}
            </span>
          </div>
        ))}
      </div>

      <div className="flex justify-between items-center text-base mb-3">
        <span>Taxa de entrega</span>
        {loadingDelivery ? (
          <span>Calculando...</span>
        ) : (
          <span className="font-medium">
            {deliveryFee.toLocaleString("pt-BR", {
              style: "currency",
              currency: "BRL",
            })}
          </span>
        )}
      </div>

      <div className="flex justify-between items-center text-lg font-semibold mb-6">
        <span>Total</span>
        {loadingDelivery ? (
          <span>Calculando...</span>
        ) : (
          <span>
            {total.toLocaleString("pt-BR", {
              style: "currency",
              currency: "BRL",
            })}
          </span>
        )}
      </div>

      {showActions && (
        <Button
          className="w-full py-3 text-base font-semibold"
          onClick={onSubmit}
          disabled={loading || loadingDelivery}
        >
          Finalizar pedido
        </Button>
      )}
    </aside>
  );
}
