export const adminService = {
  async logout() {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/logout`, {
      method: "POST",
      credentials: "include",
    });

    if (!response.ok) throw new Error("Erro ao sair da conta");
    return response.json();
  },
};
