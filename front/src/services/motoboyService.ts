import { Driver } from "@/types";

export const motoboyService = {
  async fetchMotoboys(): Promise<Driver[]> {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/motoboy`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    });

    if (!response.ok) throw { status: response.status };
    return response.json();
  },

  async createMotoboy(data: { name: string; phone: string }): Promise<Driver> {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/motoboy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(data),
    });

    if (!response.ok) throw new Error("Erro ao criar motoboy.");
    return response.json();
  },

  async toggleActive(motoboyId: number, isAvailable: boolean): Promise<void> {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/motoboy/availability/${motoboyId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ isAvailable }),
    });

    if (!response.ok) throw new Error("Erro ao atualizar status do motoboy.");
  },

  async assignToOrder(orderId: number, motoboyId: number): Promise<void> {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/order/assign-motoboy/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ motoboyId }),
    });

    if (!response.ok) throw new Error("Erro ao atribuir motoboy.");
  },
};
