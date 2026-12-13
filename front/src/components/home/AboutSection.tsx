import { Clock, MapPin, Heart } from "lucide-react";

export function AboutSection() {
  return (
    <section className="container py-16 sm:py-24">
      <div className="grid md:grid-cols-2 gap-12 items-center">
        {/* Left side - Image */}
        <div className="relative">
          <div className="aspect-square rounded-2xl overflow-hidden shadow-xl">
            <img
              src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop"
              alt="Ambiente do restaurante"
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
            />
          </div>
          <div className="absolute -bottom-6 -right-6 bg-primary text-primary-foreground p-6 rounded-xl shadow-2xl">
            <div className="text-3xl font-bold">5+</div>
            <div className="text-sm">Anos de tradição</div>
          </div>
        </div>

        {/* Right side - Content */}
        <div className="space-y-6">
          <div>
            <p className="text-sm font-semibold text-primary uppercase tracking-wider">
              Nossa História
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight">
              Sobre o Sabor Express
            </h2>
          </div>

          <p className="text-muted-foreground text-lg leading-relaxed">
            Há mais de 5 anos servindo as melhores refeições com ingredientes frescos 
            e selecionados. Nossa missão é levar sabor e qualidade até você, com um 
            atendimento que faz toda a diferença.
          </p>

          <p className="text-muted-foreground leading-relaxed">
            Cada prato é preparado com carinho por nossa equipe especializada, 
            pensando em proporcionar a melhor experiência gastronômica. Do preparo 
            à entrega, cada detalhe é cuidadosamente planejado.
          </p>

          <div className="grid sm:grid-cols-2 gap-6 pt-4">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Heart className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Feito com amor</h3>
                <p className="text-sm text-muted-foreground">
                  Cada receita é preparada com dedicação e paixão
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Entrega rápida</h3>
                <p className="text-sm text-muted-foreground">
                  Seu pedido chega quentinho em até 30 minutos
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <MapPin className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Localização perfeita</h3>
                <p className="text-sm text-muted-foreground">
                  Av. Central, 123 - fácil acesso para todos
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
