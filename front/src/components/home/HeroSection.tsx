import { Button } from "@/components/ui/button";
import { FaWhatsapp } from "react-icons/fa";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-background via-background to-primary/5">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-secondary/10 rounded-full blur-3xl" />
      
      <div className="container py-20 sm:py-32 relative">
        <div className="max-w-2xl animate-fade-in">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider">
            Delivery e retirada
          </p>
          <h1 className="mt-4 text-5xl sm:text-6xl font-bold tracking-tight bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">
            Comida incrível, entregue com carinho
          </h1>
          <p className="mt-6 text-muted-foreground text-lg leading-relaxed">
            Peça online e acompanhe seu pedido em tempo real. Cardápio variado com
            ingredientes frescos e selecionados especialmente para você.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-4 w-full">
            <Button
              size="lg"
              className="flex w-full sm:w-auto items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all hover-scale"
            >
              <a href="/#menu">Peça Agora Online</a>
            </Button>

            <Button
              size="lg"
              variant="outline"
              onClick={() =>
                window.open(
                  "https://wa.me/5511999999999?text=Olá! Gostaria de fazer um pedido",
                  "_blank"
                )
              }
              className="flex w-full sm:w-auto items-center justify-center gap-2 hover-scale"
            >
              <FaWhatsapp className="h-6 w-6" />
              <span>Falar no WhatsApp</span>
            </Button>
          </div>

          {/* Stats */}
          <div className="mt-12 grid grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-bold text-primary">1000+</div>
              <div className="text-xs sm:text-sm text-muted-foreground mt-1">Pedidos entregues</div>
            </div>
            <div className="text-center border-x border-border/50">
              <div className="text-2xl sm:text-3xl font-bold text-primary">4.9⭐</div>
              <div className="text-xs sm:text-sm text-muted-foreground mt-1">Avaliação média</div>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-bold text-primary">30min</div>
              <div className="text-xs sm:text-sm text-muted-foreground mt-1">Tempo médio</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
