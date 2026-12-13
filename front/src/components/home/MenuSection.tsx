import { MenuItem } from "@/types";
import MenuCard from "@/components/menu/MenuCard";

type Props = {
  items: MenuItem[];
  loading: boolean;
  onAdd: (item: MenuItem) => void;
};

export function MenuSection({ items, loading, onAdd }: Props) {
  return (
    <section id="menu" className="container py-12">
      <header className="mb-6">
        <h2 className="text-2xl font-bold">Cardápio do dia</h2>
        <p className="text-muted-foreground">
          Fotos reais dos nossos pratos. Clique em adicionar para incluir ao carrinho.
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <p className="text-muted-foreground">Carregando itens do cardápio...</p>
        ) : items.length > 0 ? (
          items.map((item) => <MenuCard key={item.id} item={item} onAdd={onAdd} />)
        ) : (
          <p className="text-muted-foreground">Nenhum item disponível hoje.</p>
        )}
      </div>
    </section>
  );
}
