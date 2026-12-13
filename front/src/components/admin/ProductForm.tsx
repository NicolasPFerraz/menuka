import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { menuService } from "@/services/menuService";

const DAYS_OF_WEEK = [
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
];

const productSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  description: z.string().optional(),
  price: z
    .number()
    .min(0, "Preço deve ser maior ou igual a zero"),
  availableDays: z.array(z.string()).min(1, "Selecione pelo menos um dia"),
});

type ProductFormData = z.infer<typeof productSchema>;

type Props = {
  onSuccess: () => void;
  editProduct?: {
    id: number;
    name: string;
    description?: string;
    price: number;
    file_path: string;
    available_days: string[];
  } | null;
  onClose?: () => void;
};

export function ProductForm({ onSuccess, editProduct, onClose }: Props) {
  const [open, setOpen] = useState(false);
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePath, setImagePath] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      availableDays: [],
    },
  });

  // Preencher form quando estiver editando
  useEffect(() => {
    if (editProduct) {
      // Abrir o diálogo automaticamente quando um produto para editar é passado
      setOpen(true);
      setValue("name", editProduct.name);
      setValue("description", editProduct.description || "");
      setValue("price", editProduct.price);
      setValue("availableDays", editProduct.available_days);
      setSelectedDays(editProduct.available_days);
      setImagePath(editProduct.file_path);
    }
  }, [editProduct, setValue]);

  const handleOpenChange = (value: boolean) => {
    setOpen(value);
    // Quando o diálogo for fechado manualmente, notificar o pai para limpar o produto em edição
    if (!value && editProduct && onClose) {
      onClose();
    }
  };

  const toggleDay = (day: string) => {
    const updated = selectedDays.includes(day)
      ? selectedDays.filter((d) => d !== day)
      : [...selectedDays, day];

    setSelectedDays(updated);
    setValue("availableDays", updated, { shouldValidate: true });
  };


  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    setUploadingImage(true);

    try {
      const { filePath } = await menuService.getUploadPath(file.name);
      await menuService.uploadImage(file, filePath);
      console.log("Imagem enviada para o caminho:", filePath);
      setImagePath(filePath);
    } catch (err) {
      toast({
        title: "Erro",
        description: "Falha ao enviar a imagem.",
        variant: "destructive",
      });
      setSelectedFile(null);
    } finally {
      setUploadingImage(false);
    }
  };

  const onSubmit = async (data: ProductFormData) => {
    try {
      if (!imagePath) {
        toast({
          title: "Aguarde",
          description: "A imagem ainda está sendo enviada...",
          variant: "destructive",
        });
        return;
      }

      if (editProduct) {
        // Atualizar produto existente
        await menuService.updateProduct(editProduct.id, {
          name: data.name,
          description: data.description,
          price: data.price,
          filePath: imagePath,
          availableDays: selectedDays,
        });

        toast({
          title: "Produto atualizado",
          description: "Alterações salvas com sucesso!",
        });
      } else {
        // Criar novo produto
        await menuService.createProduct({
          name: data.name,
          description: data.description,
          price: data.price,
          filePath: imagePath,
          availableDays: selectedDays,
        });

        toast({
          title: "Produto criado",
          description: "Adicionado com sucesso!",
        });
      }

      reset();
      setSelectedDays([]);
      setSelectedFile(null);
      setImagePath(null);
      setOpen(false);
      onSuccess();
    } catch (err) {
      toast({
        title: "Erro",
        description: editProduct ? "Não foi possível atualizar o produto." : "Não foi possível criar o produto.",
        variant: "destructive",
      });
    }
  };

  console.log(editProduct);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Adicionar Produto
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editProduct ? "Editar Produto" : "Adicionar Novo Produto"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Nome */}
          <div className="space-y-2">
            <Label htmlFor="name">Nome</Label>
            <Input
              id="name"
              placeholder="Ex: Pizza Margherita"
              {...register("name")}
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          {/* Descrição */}
          <div className="space-y-2">
            <Label htmlFor="description">Descrição (opcional)</Label>
            <Input
              id="description"
              placeholder="Descreva o produto"
              {...register("description")}
            />
          </div>

          {/* Preço */}
          <div className="space-y-2">
            <Label htmlFor="price">Preço (R$)</Label>
            <Input
              id="price"
              type="number"
              step="0.01"
              placeholder="0.00"
              {...register("price", { valueAsNumber: true })}
            />
            {errors.price && (
              <p className="text-sm text-destructive">{errors.price.message}</p>
            )}
          </div>

          {/* Imagem */}
          <div className="space-y-2">
            <Label htmlFor="imagePath">Imagem</Label>
            <Input
              id="imagePath"
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
            />
          </div>

          {/* Dias disponíveis */}
          <div className="space-y-3">
            <Label>Dias Disponíveis</Label>
            <div className="space-y-2">
              {DAYS_OF_WEEK.map((day) => (
                <div key={day} className="flex items-center gap-2">
                  <Checkbox
                    id={`day-${day}`}
                    checked={selectedDays.includes(day)}
                    onCheckedChange={() => toggleDay(day)}
                  />
                  <Label
                    htmlFor={`day-${day}`}
                    className="cursor-pointer font-normal"
                  >
                    {day}
                  </Label>
                </div>
              ))}
            </div>
            {errors.availableDays && (
              <p className="text-sm text-destructive">
                {errors.availableDays.message}
              </p>
            )}
          </div>

          {/* Botões */}
          <div className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset();
                setSelectedDays([]);
                setSelectedFile(null);
                setImagePath(null);
                setOpen(false);
              }}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || uploadingImage}
              className="flex-1"
            >
              {uploadingImage
                ? "Enviando imagem..."
                : isSubmitting
                  ? (editProduct ? "Salvando..." : "Criando...")
                  : (editProduct ? "Salvar Alterações" : "Criar Produto")
              }
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
