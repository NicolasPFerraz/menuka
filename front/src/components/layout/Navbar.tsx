import { useNavigate, Link } from "react-router-dom";
import React, { useState } from "react";
import { Utensils, Menu, User, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

import CartDrawer from "@/components/cart/CartDrawer";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { authService } from "@/services/authService";
import { useToast } from "@/hooks/use-toast";
import { useAuthSync } from "@/hooks/use-auth-sync";

export default function Navbar() {
  const navigate = useNavigate();
  const { user, setUser } = useAuthSync();
  const { toast } = useToast();
  const [menuOpen, setMenuOpen] = React.useState(false);

  const signOut = async () => {
    try {
      await authService.logout();
      toast({
        title: "Sessão encerrada",
        description: "Você saiu da conta com sucesso.",
      });
    } catch (err) {
      console.error("Erro ao sair:", err);
      toast({
        title: "Erro ao sair",
        description: err instanceof Error ? err.message : String(err),
        variant: "destructive",
      });
    } finally {
      // fecha o menu (se estiver aberto) antes de limpar o usuário
      setMenuOpen(false);
      setUser(null);
      navigate("/");
    }
  };

  return (
    <header className="sticky top-0 z-40 backdrop-blur supports-[backdrop-filter]:bg-background/70 border-b">
      <nav className="container flex h-24 items-center justify-between">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2"
          aria-label="Ir para a página inicial"
        >
          <img
            src="https://media-cdn.tripadvisor.com/media/photo-s/1a/97/91/52/sp.jpg"
            alt="Logo"
            className="h-20 w-20 inline-block"
          />
        </button>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-4">
          <Button variant="ghost" asChild>
            <Link to="/">Início</Link>
          </Button>

          <Button variant="ghost" asChild>
            <Link to="/#menu">Cardápio</Link>
          </Button>

          <Button variant="ghost" asChild>
            <Link to="/rastreamento">Rastrear</Link>
          </Button>

          <Button variant="ghost" asChild>
            <Link to="/admin">Admin</Link>
          </Button>
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <User className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={signOut}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Sair
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button variant="ghost" size="icon" onClick={() => navigate("/auth")} aria-label="Login">
              <User className="h-5 w-5" />
            </Button>
          )}

          <CartDrawer authenticated={!!user} />

          {/* Mobile Menu */}
          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-64">
                <div className="mt-8 flex flex-col gap-3">
                  <SheetClose asChild>
                    <Button variant="ghost" asChild>
                      <Link to="/">Início</Link>
                    </Button>
                  </SheetClose>

                  <SheetClose asChild>
                    <Button variant="ghost" asChild>
                      <Link to="/#menu">Cardápio</Link>
                    </Button>
                  </SheetClose>

                  <SheetClose asChild>
                    <Button variant="ghost" asChild>
                      <Link to="/rastreamento">Rastrear</Link>
                    </Button>
                  </SheetClose>

                  <SheetClose asChild>
                    <Button variant="ghost" asChild>
                      <Link to="/admin">Admin</Link>
                    </Button>
                  </SheetClose>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </nav>
    </header>
  );
}
