export const authService = {
  async authCustomer(): Promise<{ authenticated: boolean }> {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/customer`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    });

    if (!response.ok) {
      throw { authenticated: false, status: response.status };
    }

    return { authenticated: true };
  }
  ,
  async logout(): Promise<any> {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/logout`, {
      method: "POST",
      credentials: "include",
    });

    if (!response.ok) throw new Error("Erro ao sair da conta");
    return response.json();
  }
}