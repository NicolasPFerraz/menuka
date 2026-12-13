import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Eye, Package, ArrowRight, ArrowLeft } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { validStatuses, type OrderStatus, type Driver } from "@/types";
import { useState } from "react";

type Customer = {
  id: number;
  name?: string | null;
  phone: string;
  address?: string | null;
};

type OrderItem = {
  id: number;
  quantity: number;
  products: {
    id: number;
    name: string;
    price: number;
    file_path: string;
  };
};

type Order = {
  id: number;
  order_code: string;
  status: string | null;
  payment_method: string;
  delivery_type: string;
  total: number;
  delivery_fee: number | null;
  created_at: string;
  customers: Customer | null;
  order_items: OrderItem[];
  motoboy_id?: number | null;
  motoboys?: {
    id: number;
    name: string;
    phone: string;
  } | null;
};

type Props = {
  orders: Order[];
  motoboys: Driver[];
  onAdvanceStatus: (orderId: number, currentStatus: string | null, deliveryType: string) => void;
  onAssignMotoboy: (orderId: number, motoboyId: number) => void;
};

export function OrdersTable({ orders, motoboys, onAdvanceStatus, onAssignMotoboy }: Props) {
  const [selectedMotoboys, setSelectedMotoboys] = useState<Record<number, string>>({});
  const [openDialogs, setOpenDialogs] = useState<Record<number, boolean>>({});

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const getStatusVariant = (status: string | null): "default" | "secondary" | "destructive" | "outline" => {
    switch (status) {
      case "confirmed":
        return "secondary";
      case "preparing":
        return "default";
      case "ready":
        return "outline";
      case "out_for_delivery":
        return "default";
      case "done":
        return "outline";
      case "cancelled":
        return "destructive";
      default:
        return "outline";
    }
  };

  const getStatusLabel = (status: string | null) => {
    switch (status) {
      case "confirmed":
        return "Confirmado";
      case "preparing":
        return "Preparando";
      case "ready":
        return "Pronto";
      case "out_for_delivery":
        return "Saiu para entrega";
      case "done":
        return "Entregue";
      case "cancelled":
        return "Cancelado";
      default:
        return status || "—";
    }
  };

  const getNextStatus = (currentStatus: string | null, deliveryType: string): OrderStatus | null => {
    if (!currentStatus || currentStatus === "done" || currentStatus === "cancelled") return null;

    const currentIndex = validStatuses.indexOf(currentStatus as OrderStatus);
    if (currentIndex === -1 || currentIndex >= validStatuses.length - 1) return null;

    if (deliveryType === "pickup") {
      const next = validStatuses[currentIndex + 1];
      if (next === "out_for_delivery") return "done";
      return next;
    }

    return validStatuses[currentIndex + 1];
  };

  const getPreviousStatus = (currentStatus: string | null, deliveryType: string): OrderStatus | null => {
    if (!currentStatus || currentStatus === "confirmed" || currentStatus === "cancelled") return null;

    const currentIndex = validStatuses.indexOf(currentStatus as OrderStatus);
    if (currentIndex <= 0) return null;

    if (deliveryType === "pickup" && currentStatus === "done") {
      const previousIndex = validStatuses.indexOf("ready");
      return validStatuses[previousIndex];
    }

    return validStatuses[currentIndex - 1];
  };

  const handleWhatsAppRedirect = (phone: string, orderCode: string, order: Order) => {
    const customerName = order.customers?.name || "";
    const address = order.customers?.address || "Endereço não informado";
    const message = encodeURIComponent(
      `Olá! Você foi designado para entregar o pedido ${orderCode}.\n\n` +
      `📍 Informações de entrega:\n` +
      `Cliente: ${customerName}\n` +
      `Endereço: ${address}\n` +
      `Telefone: ${order.customers?.phone || "Não informado"}\n\n` +
      `Por favor, confirme o recebimento.`
    );
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
  };

  const handleCustomerWhatsApp = (order: Order) => {
    const customerPhone = order.customers?.phone?.replace(/\D/g, '') || "";
    const statusLabel = getStatusLabel(order.status);
    const message = encodeURIComponent(
      `Olá! Seu pedido ${order.order_code} está com status: *${statusLabel}*.\n\n` +
      `📦 Total: ${formatCurrency(order.total)}\n` +
      (order.delivery_type === "delivery" 
        ? `🚚 Tipo: Entrega\n${order.motoboys ? `Motoboy: ${order.motoboys.name}\n` : ''}` 
        : `🏪 Tipo: Retirada\n`) +
      `\nQualquer dúvida, estamos à disposição!`
    );
    window.open(`https://wa.me/55${customerPhone}?text=${message}`, '_blank');
  };

  const safeOrders = Array.isArray(orders) ? orders : [];
  const safeMotoboys = Array.isArray(motoboys) ? motoboys : [];
  const activeMotoboys = safeMotoboys.filter(m => m.active);

  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Código</TableHead>
            <TableHead>Cliente</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead className="text-right">Total</TableHead>
            <TableHead>Hora</TableHead>
            <TableHead className="text-center">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {safeOrders.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center text-muted-foreground">
                Nenhum pedido encontrado.
              </TableCell>
            </TableRow>
          ) : (
            safeOrders.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-medium">{order.order_code}</TableCell>
                <TableCell>
                  <div>
                    <div className="font-medium">{order.customers?.name || "—"}</div>
                    <div className="text-sm text-muted-foreground">{order.customers?.phone}</div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Badge variant={getStatusVariant(order.status)}>{getStatusLabel(order.status)}</Badge>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => handleCustomerWhatsApp(order)}
                          >
                            <FaWhatsapp className="h-4 w-4 text-green-600" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Notificar cliente</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                    {order.motoboys && (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() => handleWhatsAppRedirect(order.motoboys!.phone, order.order_code, order)}
                            >
                              <FaWhatsapp className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Contatar motoboy: {order.motoboys.name}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    )}
                  </div>
                </TableCell>
                <TableCell className="capitalize">
                  {order.delivery_type === "delivery" ? "Entrega" : "Retirada"}
                </TableCell>
                <TableCell className="text-right font-medium">
                  {formatCurrency(order.total)}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {new Date(order.created_at).toLocaleString("pt-BR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-center gap-2">
                    <Dialog open={openDialogs[order.id]} onOpenChange={(open) => setOpenDialogs(prev => ({ ...prev, [order.id]: open }))}>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-lg">
                        <DialogHeader>
                          <DialogTitle className="flex items-center gap-2">
                            <Package className="h-5 w-5" />
                            Pedido {order.order_code}
                          </DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="flex justify-between items-start pb-3 border-b">
                            <div>
                              <p className="font-medium">
                                {order.customers?.name || order.customers?.phone}
                              </p>
                              <p className="text-sm text-muted-foreground">{order.customers?.phone}</p>
                              {order.delivery_type === "delivery" && order.customers?.address && (
                                <p className="text-sm text-muted-foreground mt-1">
                                  {order.customers.address}
                                </p>
                              )}
                            </div>
                            <Badge variant={getStatusVariant(order.status)}>
                              {getStatusLabel(order.status)}
                            </Badge>
                          </div>

                          <div className="space-y-2">
                            {order.order_items.map((item) => (
                              <div
                                key={item.id}
                                className="flex items-center gap-3 p-2 rounded-md bg-muted/50"
                              >
                                <img
                                  src={`${import.meta.env.VITE_STORAGE_BASE_URL}${item.products.file_path}`}
                                  alt={item.products.name}
                                  className="w-12 h-12 object-cover rounded"
                                />
                                <div className="flex-1">
                                  <p className="font-medium text-sm">{item.products.name}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {item.quantity}x {formatCurrency(item.products.price)}
                                  </p>
                                </div>
                                <p className="font-semibold text-sm">
                                  {formatCurrency(item.products.price * item.quantity)}
                                </p>
                              </div>
                            ))}
                          </div>

                          <div className="space-y-2 pt-3 border-t">
                            {order.delivery_fee && order.delivery_fee > 0 && (
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Taxa de entrega</span>
                                <span>{formatCurrency(order.delivery_fee)}</span>
                              </div>
                            )}
                            <div className="flex justify-between items-center text-lg font-bold">
                              <span>Total</span>
                              <span>{formatCurrency(order.total)}</span>
                            </div>
                          </div>
                          {order.delivery_type === "delivery" && order.status === "ready" && !order.motoboy_id && (
                            <div className="space-y-2 pt-3 border-t">
                              <Label>Atribuir Motoboy</Label>
                              <div className="flex gap-2">
                                <Select
                                  value={selectedMotoboys[order.id] || ""}
                                  onValueChange={(value) =>
                                    setSelectedMotoboys((prev) => ({ ...prev, [order.id]: value }))
                                  }
                                >
                                  <SelectTrigger>
                                    <SelectValue placeholder="Selecione um motoboy" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {activeMotoboys.map((motoboy) => (
                                      <SelectItem key={motoboy.id} value={motoboy.id.toString()}>
                                        {motoboy.name}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                <Button
                                  onClick={() => {
                                    const motoboyId = selectedMotoboys[order.id];
                                    if (motoboyId) {
                                      onAssignMotoboy(order.id, Number(motoboyId));
                                    }
                                  }}
                                  disabled={!selectedMotoboys[order.id]}
                                >
                                  Atribuir
                                </Button>
                              </div>
                            </div>
                          )}

                          {order.motoboys && (
                            <div className="space-y-2 pt-3 border-t">
                              <p className="text-sm font-medium">Motoboy: {order.motoboys.name}</p>
                            </div>
                          )}
                        </div>
                      </DialogContent>
                    </Dialog>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const previousStatus = getPreviousStatus(order.status, order.delivery_type);
                          if (previousStatus) onAdvanceStatus(order.id, previousStatus, order.delivery_type);
                        }}
                        disabled={!getPreviousStatus(order.status, order.delivery_type)}
                        title="Voltar status"
                      >
                        <ArrowLeft className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => {
                          const nextStatus = getNextStatus(order.status, order.delivery_type);
                          if (nextStatus) onAdvanceStatus(order.id, nextStatus, order.delivery_type);
                        }}
                        disabled={!getNextStatus(order.status, order.delivery_type)}
                        title="Avançar status"
                      >
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
