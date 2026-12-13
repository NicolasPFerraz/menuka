import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useAuthSync } from "@/hooks/use-auth-sync";
import { LogIn, UserPlus, ArrowRight, ArrowLeft } from "lucide-react";
import { z } from "zod";

const phoneSchema = z
  .string()
  .min(10, "Telefone deve ter no mínimo 10 dígitos")
  .max(15, "Telefone deve ter no máximo 15 dígitos")
  .regex(/^[0-9+\s()-]+$/, "Telefone inválido");

const passwordSchema = z
  .string()
  .min(6, "Senha deve ter no mínimo 6 caracteres")
  .max(100, "Senha deve ter no máximo 100 caracteres");

export default function Auth() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showNameInput, setShowNameInput] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const { setUser } = useAuthSync();

  useEffect(() => {
    document.title = "Login — Sabor Express";
  }, []);

  const handleSignUp = async () => {
    try {
      phoneSchema.parse(phone);
      passwordSchema.parse(password);

      setLoading(true);
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/account`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password, name }),
        credentials: "include"
      });

      const data = await response.json();
      setLoading(false);

      if (!response.ok) {
        setShowNameInput(false);
        throw new Error(data.error?.message || "Erro ao criar conta");
      }

      toast({
        title: "Conta criada com sucesso!",
        description: "Você já pode fazer seus pedidos.",
      });
      // Se a criação também autenticou o usuário (cookie), atualiza o estado global
      setUser({});
      navigate("/");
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
        title: "Erro ao criar conta",
        description: err instanceof Error ? err.message : String(err),
        variant: "destructive",
      });
    }
  };

  const handleSignIn = async () => {
    try {
      phoneSchema.parse(phone);
      passwordSchema.parse(password);

      setLoading(true);
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password }),
        credentials: "include"
      });

      const data = await response.json();
      setLoading(false);

      if (!response.ok) {
        throw new Error(data.error?.message || "Erro ao tentar fazer login");
      }

      toast({
        title: "Login realizado!",
        description: "Bem-vindo de volta.",
      });

      // Atualiza o estado de autenticação global para notificar o Navbar
      setUser({});
      navigate("/");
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

  return (
    <section className="container py-10 max-w-md mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-center">Minha Conta</h1>

      <Tabs defaultValue="login" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="login">Login</TabsTrigger>
          <TabsTrigger value="signup">Criar Conta</TabsTrigger>
        </TabsList>

        {/* LOGIN */}
        <TabsContent value="login" className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="login-phone">Telefone</Label>
            <Input
              id="login-phone"
              type="tel"
              placeholder="+55 11 99999-9999"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="login-password">Senha</Label>
            <Input
              id="login-password"
              type="password"
              placeholder="••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <Button className="w-full" onClick={handleSignIn} disabled={loading}>
            <LogIn className="w-4 h-4 mr-2" />
            {loading ? "Entrando..." : "Entrar"}
          </Button>
        </TabsContent>

        {/* SIGNUP */}

        <TabsContent value="signup" className="space-y-4">
          {!showNameInput && (
            <>
              <div className="space-y-2">
                <Label htmlFor="signup-phone">Telefone</Label>
                <Input
                  id="signup-phone"
                  type="tel"
                  placeholder="+55 11 99999-9999"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="signup-password">Senha</Label>
                <Input
                  id="signup-password"
                  type="password"
                  placeholder="••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <Button className="w-full" onClick={() => setShowNameInput(true)} disabled={loading}>
                <ArrowRight className="w-4 h-4 mr-2" />
                Avançar
              </Button>
            </>
          )}

          {showNameInput && (
            <>
              <div className="space-y-2">
                <Label htmlFor="signup-name">Como vamos te chamar?</Label>
                <Input
                  id="signup-name"
                  type="text"
                  placeholder="Seu nome"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setShowNameInput(false)}
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Voltar
                </Button>
                <Button
                  className="flex-1"
                  onClick={handleSignUp}
                  disabled={loading}
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  {loading ? "Criando..." : "Criar Conta"}
                </Button>
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>
    </section>
  );
}
