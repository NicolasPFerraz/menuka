import { supabase } from "@/lib/supabase";

export const menuService = {
  async fetchMenu() {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/menu`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    });

    if (!response.ok) throw new Error("Erro ao carregar cardápio.");
    const data = await response.json();
    return data.menu;
  },

  async toggleAvailability(productId: number, isAvailable: boolean) {
    const response = await fetch(
      `${import.meta.env.VITE_API_URL}/api/admin/product/availability/${productId}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ isAvailable }),
      }
    );

    if (!response.ok) throw new Error("Erro ao atualizar produto.");
    return response.json();
  },

  async getUploadPath(fileName: string) {
    const response = await fetch(
      `${import.meta.env.VITE_API_URL}/api/admin/product/get-upload-url`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ fileName }),
      }
    );

    if (!response.ok) {
      throw new Error("Erro ao gerar filePath");
    }

    return await response.json(); // { filePath }
  },

  async uploadImage(file: File, filePath: string) {
    const { data, error } = await supabase.storage
      .from("restaurant-images")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (error) throw error;

    return data.path; // 🔥 caminho salvo no bucket
  },

  async createProduct(product: {
    name: string;
    description?: string;
    price: number;
    filePath: string;
    availableDays: string[];
  }) {
    const response = await fetch(
      `${import.meta.env.VITE_API_URL}/api/admin/product`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(product),
      }
    );

    if (!response.ok) throw new Error("Erro ao criar produto.");
    return response.json();
  },

  async updateProduct(productId: number, product: {
    name: string;
    description?: string;
    price: number;
    filePath?: string;
    availableDays: string[];
  }) {
    const response = await fetch(
      `${import.meta.env.VITE_API_URL}/api/admin/product/${productId}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(product),
      }
    );

    if (!response.ok) throw new Error("Erro ao atualizar produto.");
    return response.json();
  },

  async deleteProduct(productId: number) {
    const response = await fetch(
      `${import.meta.env.VITE_API_URL}/api/admin/product/${productId}`,
      {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      }
    );

    if (!response.ok) throw new Error("Erro ao excluir produto.");
    return response.json();
  },
};
