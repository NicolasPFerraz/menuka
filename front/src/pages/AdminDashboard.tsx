import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { orderService } from "@/services/orderService";
import { menuService } from "@/services/menuService";
import { adminService } from "@/services/adminService";
import { motoboyService } from "@/services/motoboyService";
import { OrdersTable } from "@/components/admin/OrdersTable";
import { MenuManager } from "@/components/admin/MenuManager";
import { MotoboyManager } from "@/components/admin/MotoboyManager";
import { Driver } from "@/types";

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

type Product = {
  id: number;
  name: string;
  price: number;
  file_path: string;
  active: boolean;
  available_days: string[];
};

export default function AdminDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [menu, setMenu] = useState<Product[]>([]);
  const [motoboys, setMotoboys] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(false);
  const [menuLoading, setMenuLoading] = useState(false);
  const [motoboyLoading, setMotoboyLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    document.title = "Painel do Restaurante — Sabor Express";
    fetchOrders(true);
    fetchMenu();
    fetchMotoboys();

    const interval = setInterval(() => {
      fetchOrders(false);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const fetchOrders = async (showLoading = true) => {
    try {
      if (showLoading) {
        setLoading(true);
      }
      setError(null);

      const data = await orderService.fetchOrders();
      setOrders(data);
    } catch (err) {
      if (err.status === 401) {
        navigate("/admin/login");
        return;
      }
      setError("Não foi possível carregar os pedidos.");
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  };

  const fetchMenu = async () => {
    try {
      setMenuLoading(true);
      const data = await menuService.fetchMenu();
      setMenu(data);
    } catch (err) {
      if (err.status === 401) {
        navigate("/admin/login");
        return;
      }
      toast({
        title: "Erro",
        description: "Não foi possível carregar o cardápio.",
        variant: "destructive",
      });
    } finally {
      setMenuLoading(false);
    }
  };

  const fetchMotoboys = async () => {
    try {
      setMotoboyLoading(true);
      const data = await motoboyService.fetchMotoboys();
      setMotoboys(data);
    } catch (err) {
      if (err.status === 401) {
        navigate("/admin/login");
        return;
      }
      toast({
        title: "Erro",
        description: "Não foi possível carregar os motoboys.",
        variant: "destructive",
      });
    } finally {
      setMotoboyLoading(false);
    }
  };

  const handleAdvanceStatus = async (
    orderId: number,
    currentStatus: string | null,
    deliveryType: string
  ) => {
    try {
      await orderService.updateStatus(orderId, currentStatus || "confirmed");
      await fetchOrders();
    } catch (err) {
      console.error(err);
      setError("Não foi possível atualizar o status do pedido.");
    }
  };

  const handleToggleAvailability = async (productId: number, isAvailable: boolean) => {
    try {
      await menuService.toggleAvailability(productId, isAvailable);
      await fetchMenu();
      toast({
        title: "Produto atualizado",
        description: `O produto agora está ${isAvailable ? "disponível" : "indisponível"}.`,
      });
    } catch (err) {
      toast({
        title: "Erro",
        description: "Não foi possível atualizar a disponibilidade.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteProduct = async (productId: number) => {
    try {
      await menuService.deleteProduct(productId);
      await fetchMenu();
      toast({
        title: "Produto excluído",
        description: "O produto foi removido com sucesso.",
      });
    } catch (err) {
      toast({
        title: "Erro",
        description: "Não foi possível excluir o produto.",
        variant: "destructive",
      });
    }
  };

  const handleToggleMotoboyActive = async (motoboyId: number, active: boolean) => {
    try {
      await motoboyService.toggleActive(motoboyId, active);
      await fetchMotoboys();
      toast({
        title: "Status atualizado",
        description: `O motoboy está agora ${active ? "ativo" : "inativo"}.`,
      });
    } catch (err) {
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o status do motoboy.",
        variant: "destructive",
      });
    }
  };

  const handleAssignMotoboy = async (orderId: number, motoboyId: number) => {
    try {
      await motoboyService.assignToOrder(orderId, motoboyId);
      await fetchOrders();
      toast({
        title: "Motoboy atribuído",
        description: "O motoboy foi atribuído ao pedido com sucesso.",
      });
    } catch (err) {
      toast({
        title: "Erro",
        description: "Não foi possível atribuir o motoboy.",
        variant: "destructive",
      });
    }
  };

  const handleLogout = async () => {
    try {
      await adminService.logout();
      toast({
        title: "Sessão encerrada",
        description: "Você saiu da conta com sucesso.",
      });
      navigate("/admin/login");
    } catch (err) {
      toast({
        title: "Erro ao sair",
        description: err instanceof Error ? err.message : String(err),
        variant: "destructive",
      });
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Painel Administrativo</h1>
          <p className="text-muted-foreground">Gerencie pedidos, cardápio e equipe</p>
        </div>

        <div className="flex gap-2">
          <Button onClick={handleLogout} variant="destructive" size="sm" title="Sair da conta">
            <LogOut className="h-4 w-4 mr-1" />
            Sair
          </Button>
        </div>
      </div>

      <Tabs defaultValue="orders" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-3">
          <TabsTrigger value="orders">Pedidos</TabsTrigger>
          <TabsTrigger value="menu">Cardápio</TabsTrigger>
          <TabsTrigger value="drivers">Motoboys</TabsTrigger>
        </TabsList>

        <TabsContent value="orders" className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-muted-foreground">Carregando pedidos...</p>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-destructive">{error}</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-muted-foreground">Nenhum pedido encontrado.</p>
            </div>
          ) : (
            <OrdersTable
              orders={orders}
              motoboys={motoboys}
              onAdvanceStatus={handleAdvanceStatus}
              onAssignMotoboy={handleAssignMotoboy}
            />
          )}
        </TabsContent>

        <TabsContent value="menu" className="space-y-4">
          {menuLoading ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-muted-foreground">Carregando cardápio...</p>
            </div>
          ) : menu.length === 0 ? (
            <div>
              <MenuManager
                menu={menu}
                onToggleAvailability={handleToggleAvailability}
                onProductCreated={fetchMenu}
                onProductDeleted={fetchMenu}
                onDeleteProduct={handleDeleteProduct}
              />
              <div className="flex items-center justify-center py-12">
                <p className="text-muted-foreground">Nenhum produto cadastrado.</p>
              </div>
            </div>
          ) : (
            <MenuManager
              menu={menu}
              onToggleAvailability={handleToggleAvailability}
              onProductCreated={fetchMenu}
              onProductDeleted={fetchMenu}
              onDeleteProduct={handleDeleteProduct}
            />
          )}
        </TabsContent>

        <TabsContent value="drivers" className="space-y-4">
          {motoboyLoading ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-muted-foreground">Carregando motoboys...</p>
            </div>
          ) : (
            <MotoboyManager
              motoboys={motoboys}
              onToggleActive={handleToggleMotoboyActive}
              onMotoboyCreated={fetchMotoboys}
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
