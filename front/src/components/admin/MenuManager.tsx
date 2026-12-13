import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Pencil, Trash2 } from "lucide-react";
import { ProductForm } from "./ProductForm";

type Product = {
  id: number;
  name: string;
  price: number;
  file_path: string;
  active: boolean;
  available_days: string[];
};

type Props = {
  menu: Product[];
  onToggleAvailability: (productId: number, isAvailable: boolean) => void;
  onProductCreated: () => void;
  onProductDeleted: () => void;
  onDeleteProduct: (productId: number) => void;
};

export function MenuManager({ menu, onToggleAvailability, onProductCreated, onProductDeleted, onDeleteProduct }: Props) {
  const [day, setDay] = useState<string>("Todos");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <ProductForm 
          onSuccess={() => {
            onProductCreated();
            setEditingProduct(null);
          }} 
          editProduct={editingProduct}
          onClose={() => setEditingProduct(null)}
        />
        <Select value={day} onValueChange={setDay}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filtrar por dia" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Todos">Todos os dias</SelectItem>
            <SelectItem value="Segunda">Segunda</SelectItem>
            <SelectItem value="Terça">Terça</SelectItem>
            <SelectItem value="Quarta">Quarta</SelectItem>
            <SelectItem value="Quinta">Quinta</SelectItem>
            <SelectItem value="Sexta">Sexta</SelectItem>
            <SelectItem value="Sábado">Sábado</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Produto</TableHead>
              <TableHead>Preço</TableHead>
              <TableHead>Dias</TableHead>
              <TableHead className="text-center">Disponível</TableHead>
              <TableHead className="text-center">Ações</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {menu
              .filter((product) => day === "Todos" || product.available_days.includes(day))
              .map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="flex items-center gap-3">
                    <img
                      src={`${import.meta.env.VITE_STORAGE_BASE_URL}${product.file_path}`}
                      alt={product.name}
                      className="w-12 h-12 object-cover rounded"
                    />
                    <span className="font-medium">{product.name}</span>
                  </TableCell>

                  <TableCell>
                    {new Intl.NumberFormat("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    }).format(product.price)}
                  </TableCell>

                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {product.available_days.slice(0, 3).map((d) => (
                        <Badge key={d} variant="outline" className="text-xs">
                          {d}
                        </Badge>
                      ))}
                      {product.available_days.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{product.available_days.length - 3}
                        </Badge>
                      )}
                    </div>
                  </TableCell>

                  <TableCell className="text-center">
                    <div className="flex justify-center items-center gap-2">
                      <Switch
                        checked={product.active}
                        onCheckedChange={(checked) => onToggleAvailability(product.id, checked)}
                      />
                      <Label className="text-sm text-muted-foreground">
                        {product.active ? "Sim" : "Não"}
                      </Label>
                    </div>
                  </TableCell>

                  <TableCell className="text-center">
                    <div className="flex justify-center items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setEditingProduct(product)}
                        title="Editar produto"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>

                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Excluir produto"
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
                            <AlertDialogDescription>
                              Tem certeza que deseja excluir "{product.name}"? Esta ação não pode ser desfeita.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => onDeleteProduct(product.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Excluir
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
