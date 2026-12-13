import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { LogIn, LogOut } from "lucide-react";
import { z } from "zod";

const usernameSchema = z
  .string()
  .min(3, "Usuário deve ter pelo menos 3 caracteres")
  .max(50, "Usuário muito longo");

const passwordSchema = z
  .string()
  .min(6, "Senha deve ter pelo menos 6 caracteres")
  .max(100, "Senha muito longa");

export default function AdminAuth() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Login Admin — Sabor Express";
  }, []);

  const handleLogin = async () => {
    try {
      usernameSchema.parse(username);
      passwordSchema.parse(password);

      setLoading(true);
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
        credentials: "include",
      });

      const data = await response.json();
      setLoading(false);

      if (!response.ok) throw new Error(data.error?.message || "Erro ao fazer login");

      toast({
        title: "Login realizado!",
        description: "Bem-vindo ao painel administrativo.",
      });

      navigate("/admin");
    } catch (err) {
      setLoading(false);
      if (err instanceof z.ZodError) {
        toast({
          title: "Erro de validação",
          description: err.errors[0].message,
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Erro ao fazer login",
        description: err instanceof Error ? err.message : String(err),
        variant: "destructive",
      });
    }
  };

  const handleLogout = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/logout`, {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) throw new Error("Erro ao sair da conta");

      toast({
        title: "Sessão encerrada",
        description: "Você saiu da conta com sucesso.",
      });

      navigate("/admin/login");
    } catch (err) {
      toast({
        title: "Erro ao sair",
        description: err instanceof Error ? err.message : String(err),
        variant: "destructive",
      });
    }
  };

  return (
    <section className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md bg-card p-8 rounded-2xl shadow-sm border">
        <h1 className="text-3xl font-bold mb-6 text-center">Painel Administrativo</h1>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="username">Usuário</Label>
            <Input
              id="username"
              type="text"
              placeholder="admin"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Senha</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <Button className="w-full" onClick={handleLogin} disabled={loading}>
            <LogIn className="w-4 h-4 mr-2" />
            {loading ? "Entrando..." : "Entrar"}
          </Button>

          <Button
            className="w-full"
            variant="outline"
            onClick={handleLogout}
            title="Encerrar sessão"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sair
          </Button>
        </div>
      </div>
    </section>
  );
}
