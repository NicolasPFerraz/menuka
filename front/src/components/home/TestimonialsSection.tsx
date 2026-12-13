import { Star } from "lucide-react";
import { Card } from "@/components/ui/card";

const testimonials = [
  {
    name: "Maria Silva",
    rating: 5,
    comment: "A melhor comida da região! Sempre fresquinha e o atendimento é impecável. Peço toda semana!",
    date: "Há 2 semanas",
  },
  {
    name: "João Santos",
    rating: 5,
    comment: "Entrega super rápida e a comida chega quentinha. O sistema de rastreamento é muito prático!",
    date: "Há 1 mês",
  },
  {
    name: "Ana Oliveira",
    rating: 5,
    comment: "Ingredientes de qualidade, porções generosas e preço justo. Recomendo muito!",
    date: "Há 3 semanas",
  },
];

export function TestimonialsSection() {
  return (
    <section className="container py-16 sm:py-24 bg-gradient-to-b from-background to-secondary/20">
      <div className="text-center mb-12">
        <p className="text-sm font-semibold text-primary uppercase tracking-wider">
          Depoimentos
        </p>
        <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight">
          O que nossos clientes dizem
        </h2>
        <p className="mt-4 text-muted-foreground text-lg max-w-2xl mx-auto">
          Milhares de clientes satisfeitos em toda a região
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {testimonials.map((testimonial, index) => (
          <Card
            key={index}
            className="p-6 hover:shadow-lg transition-all duration-300 hover-scale bg-card"
          >
            {/* Rating stars */}
            <div className="flex gap-1 mb-4">
              {[...Array(testimonial.rating)].map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-primary text-primary" />
              ))}
            </div>

            {/* Comment */}
            <p className="text-muted-foreground mb-4 leading-relaxed">
              "{testimonial.comment}"
            </p>

            {/* Author info */}
            <div className="flex items-center justify-between pt-4 border-t border-border/50">
              <div>
                <div className="font-semibold">{testimonial.name}</div>
                <div className="text-sm text-muted-foreground">{testimonial.date}</div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Overall rating */}
      <div className="mt-12 text-center">
        <div className="inline-flex items-center gap-2 bg-primary/10 px-6 py-3 rounded-full">
          <Star className="w-5 h-5 fill-primary text-primary" />
          <span className="font-semibold">4.9 de 5.0</span>
          <span className="text-muted-foreground">• Baseado em 500+ avaliações</span>
        </div>
      </div>
    </section>
  );
}
