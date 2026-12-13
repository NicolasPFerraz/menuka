import { MenuItem } from "@/types";
import { Button } from "@/components/ui/button";

export default function MenuCard({ item, onAdd }: { item: MenuItem; onAdd: (item: MenuItem) => void }) {
  return (
    <article className="rounded-lg border overflow-hidden bg-card">
      <img src={`${import.meta.env.VITE_STORAGE_BASE_URL}${item.file_path}`} alt={`Foto de ${item.name}`} loading="lazy" className="w-full h-44 object-cover" />
      <div className="p-4 flex flex-col gap-2">
        <h3 className="font-semibold text-base">{item.name}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
        <div className="flex items-center justify-between pt-2">
          <span className="font-semibold">{(item.price / 1).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</span>
          <Button onClick={() => onAdd(item)} disabled={!item.active} variant="default" size="sm">
            {item.active ? "Adicionar" : "Indisponível"}
          </Button>
        </div>
      </div>
    </article>
  );
}
