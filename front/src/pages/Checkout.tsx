import { useEffect, useMemo, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { DeliveryMethod, Order, PaymentMethods } from "@/types";
import { useToast } from "@/hooks/use-toast";
import { QrCode, Banknote, CreditCard } from "lucide-react";
import { CheckoutSummary } from "@/components/checkout/CheckoutSummary";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export default function Checkout() {
  useEffect(() => {
    document.title = "Checkout — Sabor Express";
    handleGetDeliveryAddress();
  }, []);

  const navigate = useNavigate();
  const { lines, updateQty, remove, clear } = useCart();
  const { toast } = useToast();

  const [loading, setLoading] = useState(false);
  const [isCalculatingDelivery, setIsCalculatingDelivery] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [method, setMethod] = useState<DeliveryMethod>("ENTREGA");
  const [paymentMethod, setPaymentMethod] = useState("");
  // Customer address fields
  const [street, setStreet] = useState("");
  const [number, setNumber] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const address = `${street}, ${number}, ${neighborhood}, Franca, SP`;
  const [quoteId, setQuoteId] = useState<number | null>(null);

  const [deliveryFee, setDeliveryFee] = useState(0);

  // Total do pedido
  const total = useMemo(() => {
    const subtotal = lines.reduce((sum, l) => sum + l.item.price * l.quantity, 0);
    return subtotal + (method === "ENTREGA" ? deliveryFee : 0);
  }, [lines, deliveryFee, method]);

  // Reseta ou mantém taxa conforme método
  const calcTimerRef = useRef<number | null>(null);
  useEffect(() => {
    if (method === "RETIRADA") {
      // Se for retirada, zera e cancela qualquer cálculo pendente
      setDeliveryFee(0);
      if (calcTimerRef.current) {
        clearTimeout(calcTimerRef.current);
        calcTimerRef.current = null;
      }
      return;
    }

    // Só tenta calcular quando os campos possuírem algo válido (trim evita espaços)
    const hasAddress = street.trim() !== "" && number.trim() !== "" && neighborhood.trim() !== "";
    if (!hasAddress) return;

    // Debounce para evitar chamadas múltiplas durante edição/autofill rápido
    if (calcTimerRef.current) clearTimeout(calcTimerRef.current);
    calcTimerRef.current = window.setTimeout(() => {
      handleCalculateDelivery();
    }, 500);

    return () => {
      if (calcTimerRef.current) {
        clearTimeout(calcTimerRef.current);
        calcTimerRef.current = null;
      }
    };
  }, [method, street, number, neighborhood]);

  // Recalcula o frete quando o usuário escolhe a forma de pagamento
  useEffect(() => {
    // Só executar quando houver escolha e for entrega
    if (!paymentMethod) return;
    if (method !== "ENTREGA") return;

    const hasAddress = street.trim() !== "" && number.trim() !== "" && neighborhood.trim() !== "";
    if (!hasAddress) return;

    // Chama cálculo (sem debounce extra aqui — já temos debounce quando os campos mudam)
    handleCalculateDelivery();
  }, [paymentMethod]);

  // Abre modal de revisão: valida e garante cálculo final (se for entrega)
  const handleOpenReview = async () => {
    if (lines.length === 0) {
      toast({ title: "Carrinho vazio", description: "Adicione itens ao carrinho antes de revisar." });
      return;
    }

    if (method === "ENTREGA" && (!street.trim() || !number.trim() || !neighborhood.trim())) {
      toast({ title: "Dados incompletos", description: "Preencha o endereço antes de revisar." });
      return;
    }

    // Se for entrega, garantir que calculamos o frete (aguardar se necessário)
    if (method === "ENTREGA") {
      await handleCalculateDelivery();
    }

    setShowReview(true);
  };

  const handleCalculateDelivery = async (): Promise<boolean> => {
    try {
      // evita chamadas concorrentes
      if (isCalculatingDelivery) return false;
      setIsCalculatingDelivery(true);
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/order/calculate-delivery-fee`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address }),
        credentials: "include"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erro ao calcular entrega");
      }

      setDeliveryFee(data.deliveryFee || 0);
      setQuoteId(data.quoteId);
      setIsCalculatingDelivery(false);
      return true;

    } catch (err) {
      setIsCalculatingDelivery(false);
      console.error("Erro ao calcular entrega:", err);
      toast({
        title: "Erro ao calcular entrega",
        description: err instanceof Error ? err.message : String(err),
        variant: "destructive",
      });
      return false;
    }
  }

  const handleSubmit = async () => {
    try {
      if (lines.length === 0) {
        toast({
          title: "Carrinho vazio",
          description: "Adicione itens ao carrinho antes de finalizar."
        });
        return;
      }
      if (method === "ENTREGA" && (!street || !number || !neighborhood)) {
        toast({ title: "Dados incompletos", description: "Preencha os campos obrigatórios." });
        return;
      }

      const paymentMap: Record<string, PaymentMethods> = {
        "PIX": "pix",
        "Dinheiro": "cash",
        "Cartão": "card",
      };

      const paymentMethodMapped = (paymentMap[paymentMethod] || "") as PaymentMethods;
      const address = `${street}, ${number}, ${neighborhood}`;

      const order: Order = {
        payment_method: paymentMethodMapped,
        delivery_type: method === "ENTREGA" ? "delivery" : "pickup",
        ...(method === "ENTREGA" && { delivery_address: address }), // só envia se for entrega
        delivery_quote_id: quoteId,
        order_items: lines.map((l) => ({
          product_id: Number(l.item.id),
          quantity: l.quantity,
        })),
      };

      console.log("Criando pedido:", order)

      // se tudo tiver ok, envia para a API
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order),
        credentials: "include"
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Erro ao criar o pedido");
      }
      clear();

      navigate(`/rastreamento/${data.order_code}`);
      toast({
        title: "Pedido criado com sucesso!",
        description: "Rastreie seu pedido abaixo.",
      });
    } catch (err) {
      toast({
        title: "Erro ao criar pedido",
        description: err instanceof Error ? err.message : String(err),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGetDeliveryAddress = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/customer/address`, {
        method: "GET",
        credentials: "include"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erro ao obter endereço de entrega");
      }

      const parts = data.address.split(",").map((part: string) => part.trim());

      setStreet(parts[0] || "");
      setNumber(parts[1] || "");
      setNeighborhood(parts[2] || "");
    } catch (err) {
      console.error("Erro ao obter endereço de entrega:", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="container py-10">
      <h1 className="text-3xl font-bold mb-6">Finalizar Pedido</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Coluna principal */}
        <div className="lg:col-span-2 space-y-6">
          {/* Itens do carrinho */}
          <div className="rounded-lg border p-4">
            <h2 className="font-semibold mb-4">Itens</h2>
            {lines.length === 0 ? (
              <p className="text-muted-foreground">Seu carrinho está vazio.</p>
            ) : (
              <div className="space-y-4">
                {lines.map((l) => (
                  <div key={l.item.id} className="bg-muted/30 rounded-lg p-2">
                    <div className="flex gap-3">
                      <img
                        src={`${import.meta.env.VITE_STORAGE_BASE_URL}${l.item.file_path}`}
                        alt={l.item.name}
                        className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium truncate">{l.item.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {(l.item.price / 1).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                        </p>
                        <p className="text-sm font-medium mt-1">
                          Total: {(l.item.price * l.quantity / 1).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-3 pt-3 border-t">
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline" onClick={() => updateQty(l.item.id, Math.max(1, l.quantity - 1))}>-</Button>
                        <span className="w-8 text-center font-medium">{l.quantity}</span>
                        <Button size="sm" variant="outline" onClick={() => updateQty(l.item.id, l.quantity + 1)}>+</Button>
                      </div>
                      <Button size="sm" variant="ghost" onClick={() => remove(l.item.id)} className="text-destructive hover:text-destructive">
                        Remover
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Entrega ou Retirada */}
          <div className="rounded-lg border p-4">
            <h2 className="font-semibold mb-4">Entrega ou Retirada</h2>
            <RadioGroup defaultValue={method} onValueChange={(v) => setMethod(v as DeliveryMethod)} className="grid grid-cols-2 max-w-sm gap-2">
              <div className="flex items-center space-x-2 rounded-md border p-2">
                <RadioGroupItem value="ENTREGA" id="m1" />
                <Label htmlFor="m1">Entrega</Label>
              </div>
              <div className="flex items-center space-x-2 rounded-md border p-2">
                <RadioGroupItem value="RETIRADA" id="m2" />
                <Label htmlFor="m2">Retirada</Label>
              </div>
            </RadioGroup>
          </div>

          {/* Dados do cliente */}
          {method === "ENTREGA" && (
            <div className="rounded-lg border p-4 space-y-4">
              <h2 className="font-semibold">Local de entrega</h2>
              <>
                <div className="space-y-2">
                  {/* Rua e Número na mesma linha */}
                  <div className="flex gap-2">
                    <Input
                      id="street"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      placeholder="Rua"
                      className="flex-1"
                    />
                    <Input
                      id="number"
                      value={number}
                      onChange={(e) => setNumber(e.target.value)}
                      placeholder="Nº"
                      className="w-24"
                    />
                  </div>

                  {/* Bairro abaixo */}
                  <Input
                    id="neighborhood"
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    onBlur={() => handleCalculateDelivery()}
                    placeholder="Bairro"
                  />
                </div>
              </>
            </div>
          )}
        </div>

        {/* Coluna direita: pagamento e resumo */}
        <div className="space-y-6">
          {/* Forma de pagamento */}
          <div className="rounded-lg border p-4">
            <h2 className="font-semibold mb-4">Forma de Pagamento</h2>
            <RadioGroup defaultValue={paymentMethod} onValueChange={setPaymentMethod} className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="flex items-center space-x-2 rounded-md border p-3">
                <RadioGroupItem value="PIX" id="pix" />
                <QrCode className="h-5 w-5 text-primary" />
                <Label htmlFor="pix" className="cursor-pointer">PIX</Label>
              </div>
              <div className="flex items-center space-x-2 rounded-md border p-3">
                <RadioGroupItem value="Dinheiro" id="dinheiro" />
                <Banknote className="h-5 w-5 text-primary" />
                <Label htmlFor="dinheiro" className="cursor-pointer">Dinheiro</Label>
              </div>
              <div className="flex items-center space-x-2 rounded-md border p-3">
                <RadioGroupItem value="Cartão" id="cartao" />
                <CreditCard className="h-5 w-5 text-primary" />
                <Label htmlFor="cartao" className="cursor-pointer">Cartão</Label>
              </div>
            </RadioGroup>
          </div>

          <CheckoutSummary
            lines={lines}
            deliveryFee={deliveryFee}
            total={total}
            loading={loading}
            loadingDelivery={isCalculatingDelivery}
            onSubmit={handleSubmit}
          />
        </div>
      </div>
    </section>
  );
}
