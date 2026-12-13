export default function Footer() {
  return (
    <footer className="border-t mt-16">
      <div className="container py-8 text-sm text-muted-foreground flex flex-col md:flex-row items-center justify-between gap-4">
        <p>&copy; {new Date().getFullYear()} Sabor Express. Todos os direitos reservados.</p>
        <p>Aberto todos os dias, 11h às 23h • Telefone: (11) 99999-9999</p>
      </div>
    </footer>
  );
}
