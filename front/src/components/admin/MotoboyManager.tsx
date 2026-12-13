import { Driver } from "@/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { MotoboyForm } from "./MotoboyForm";

type Props = {
  motoboys: Driver[];
  onToggleActive: (motoboyId: number, active: boolean) => void;
  onMotoboyCreated: () => void;
};

export function MotoboyManager({ motoboys, onToggleActive, onMotoboyCreated }: Props) {
  const safeMotoboys = Array.isArray(motoboys) ? motoboys : [];

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <MotoboyForm onSuccess={onMotoboyCreated} />
      </div>

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Telefone</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-center">Ativo</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {safeMotoboys.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground">
                  Nenhum motoboy cadastrado.
                </TableCell>
              </TableRow>
            ) : (
              safeMotoboys.map((motoboy) => (
                <TableRow key={motoboy.id}>
                  <TableCell className="font-medium">{motoboy.name}</TableCell>
                  <TableCell>{motoboy.phone}</TableCell>
                  <TableCell>
                    {motoboy.active ? (
                      <span className="text-green-600">Disponível</span>
                    ) : (
                      <span className="text-muted-foreground">Indisponível</span>
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    <Switch
                      checked={motoboy.active}
                      onCheckedChange={(checked) => onToggleActive(Number(motoboy.id), checked)}
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
