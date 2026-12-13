export const orderService = {
  async fetchOrders() {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/order`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    });

    if (!response.ok) throw { status: response.status };
    return response.json();
  },

  async updateStatus(orderId: number, newStatus: string) {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/order/status/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ status: newStatus }),
    });

    if (!response.ok) throw new Error("Erro ao atualizar status.");
    return response.json();
  },
};
