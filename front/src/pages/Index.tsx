import { useEffect, useState } from "react";
import { useCart } from "@/contexts/CartContext";
import type { MenuItem } from "@/types";
import { HeroSection } from "@/components/home/HeroSection";
import { AboutSection } from "@/components/home/AboutSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { MenuSection } from "@/components/home/MenuSection";

export default function Index() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const { add } = useCart();

  // 🔹 Busca o cardápio da API
  const fetchMenuItems = async (): Promise<void> => {
    try {
      setLoading(true);
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/menu`, {
        method: "GET",
        credentials: 'include',
        headers: { "Content-Type": "application/json" },
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || "Erro ao buscar o cardápio");
      }

      const filtered = filterFeaturedItems(data.menu as MenuItem[]);
      setItems(filtered);
    } catch (error) {
      console.error("Erro ao buscar o menu:", error);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Filtra itens disponíveis no dia
  const filterFeaturedItems = (items: MenuItem[]): MenuItem[] => {
    if (!Array.isArray(items)) return [];

    const today = new Date().toLocaleDateString("pt-BR", { weekday: "long" });

    const dayMap: Record<string, string> = {
      "segunda-feira": "Segunda",
      "terça-feira": "Terça",
      "quarta-feira": "Quarta",
      "quinta-feira": "Quinta",
      "sexta-feira": "Sexta",
      "sábado": "Sábado",
      "domingo": "Domingo",
    };

    const currentDay = dayMap[today] || "";

    return items.filter(
      (item) =>
        item.active &&
        (item.available_days?.includes(currentDay) ||
          item.available_days?.includes("Todos os dias"))
    );
  };

  // 🔹 Carrega o cardápio ao montar o componente
  useEffect(() => {
    fetchMenuItems();
    document.title = "Sabor Express — Delivery rápido e delicioso";
  }, []);

  // 🔹 Adiciona item ao carrinho
  const handleAddToCart = (item: MenuItem): void => {
    add(item);
  };

  return (
    <>
      <HeroSection />

      <p className="border-t mx-8"></p>

      <AboutSection />

      <p className="border-t mx-8"></p>

      <MenuSection items={items} loading={loading} onAdd={handleAddToCart} />

      <p className="border-t mx-8"></p>

      <TestimonialsSection />

      {/* Informações */}
      <section className="container pb-16">
        <div className="rounded-xl border p-6 bg-secondary">
          <h3 className="text-xl font-semibold">Horário de funcionamento</h3>
          <p className="text-muted-foreground">• Todos os dias, 11h às 23h</p>
          <p className="text-muted-foreground">• Endereço: Av. Central, 123</p>
        </div>
      </section>

      {/* Mapa */}
      <section className="container pb-16">
        <div className="rounded-full">
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d6353.025210103328!2d-47.41645243204151!3d-20.530356176374756!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x94b0a7c047a2a3f1%3A0x85f67499d2573a32!2sRestaurante%20Comida%20de%20Casa!5e1!3m2!1spt-BR!2sbr!4v1755032968698!5m2!1spt-BR!2sbr"
            className="w-full h-96 rounded-xl"
            loading="lazy"
          ></iframe>
        </div>
      </section>
    </>
  );
}
