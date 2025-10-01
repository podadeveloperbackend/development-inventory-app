import { Category, Product, Supplier } from "@/app/types";
import axiosInstance from "@/utils/axiosInstance";
import { create } from "zustand";

// Helper logger
const devLog = (...args: any[]) => {
  if (process.env.NODE_ENV === "development") {
    console.log(...args);
  }
};
const devError = (...args: any[]) => {
  if (process.env.NODE_ENV === "development") {
    console.error(...args);
  }
};

interface ProductState {
  allProducts: Product[];
  categories: Category[];
  suppliers: Supplier[];
  isLoading: boolean;
  openDialog: boolean;
  setOpenDialog: (openDialog: boolean) => void;
  openProductDialog: boolean;
  setOpenProductDialog: (openProductDialog: boolean) => void;
  selectedProduct: Product | null;
  setSelectedProduct: (product: Product | null) => void;
  setAllProducts: (allProducts: Product[]) => void;
  loadProducts: () => Promise<void>;
  loadCategories: () => Promise<void>;
  loadSuppliers: () => Promise<void>;
  addProduct: (product: Product) => Promise<{ success: boolean }>;
  updateProduct: (updatedProduct: Product) => Promise<{ success: boolean }>;
  deleteProduct: (productId: string) => Promise<{ success: boolean }>;
  addCategory: (category: Category) => void;
  editCategory: (categoryId: string, newCategoryName: string) => void;
  deleteCategory: (categoryId: string) => void;
  addSupplier: (supplier: Supplier) => void;
  editSupplier: (supplierId: string, newSupplierName: string) => void;
  deleteSupplier: (supplierId: string) => void;
}

export const useProductStore = create<ProductState>((set) => ({
  allProducts: [],
  categories: [],
  suppliers: [],
  isLoading: false,
  selectedProduct: null,
  openDialog: false,
  openProductDialog: false,

  setOpenDialog: (openDialog) => set({ openDialog }),
  setOpenProductDialog: (openProductDialog) => set({ openProductDialog }),
  setSelectedProduct: (product) => set({ selectedProduct: product }),
  setAllProducts: (allProducts) => set({ allProducts }),

  loadProducts: async () => {
    set({ isLoading: true });
    try {
      const response = await axiosInstance.get("/products");
      set({ allProducts: response.data || [] });
      devLog("Products loaded:", response.data);
    } catch (error) {
      devError("Error loading products:", error);
      set({ allProducts: [] });
    } finally {
      set({ isLoading: false });
    }
  },

  addProduct: async (product) => {
    set({ isLoading: true });
    try {
      const response = await axiosInstance.post("/products", product);
      const newProduct = response.data;
      set((state) => ({ allProducts: [...state.allProducts, newProduct] }));
      devLog("Product added:", newProduct);
      return { success: true };
    } catch (error) {
      devError("Error adding product:", error);
      return { success: false };
    } finally {
      set({ isLoading: false });
    }
  },

  updateProduct: async (updatedProduct) => {
    set({ isLoading: true });
    try {
      const response = await axiosInstance.put(
        `/products/${updatedProduct.id}`,
        updatedProduct
      );
      const newProduct = response.data;
      set((state) => ({
        allProducts: state.allProducts.map((p) =>
          p.id === newProduct.id ? newProduct : p
        ),
      }));
      devLog("Product updated:", newProduct);
      return { success: true };
    } catch (error) {
      devError("Error updating product:", error);
      return { success: false };
    } finally {
      set({ isLoading: false });
    }
  },

  deleteProduct: async (productId) => {
    set({ isLoading: true });
    try {
      await axiosInstance.delete(`/products/${productId}`);
      set((state) => ({
        allProducts: state.allProducts.filter((p) => p.id !== productId),
      }));
      return { success: true };
    } catch (error) {
      devError("Error deleting product:", error);
      return { success: false };
    } finally {
      set({ isLoading: false });
    }
  },

  loadCategories: async () => {
    try {
      const response = await axiosInstance.get("/categories");
      set({ categories: response.data });
      devLog("Categories loaded:", response.data);
    } catch (error) {
      devError("Error loading categories:", error);
    }
  },

  addCategory: (category) =>
    set((state) => ({ categories: [...state.categories, category] })),

  editCategory: (categoryId, newCategoryName) =>
    set((state) => ({
      categories: state.categories.map((cat) =>
        cat.id === categoryId ? { ...cat, name: newCategoryName } : cat
      ),
    })),

  deleteCategory: (categoryId) =>
    set((state) => ({
      categories: state.categories.filter((cat) => cat.id !== categoryId),
    })),

  loadSuppliers: async () => {
    try {
      const response = await axiosInstance.get("/suppliers");
      set({ suppliers: response.data });
      devLog("Suppliers loaded:", response.data);
    } catch (error) {
      devError("Error loading suppliers:", error);
    }
  },

  addSupplier: (supplier) =>
    set((state) => ({ suppliers: [...state.suppliers, supplier] })),

  editSupplier: (supplierId, newSupplierName) =>
    set((state) => ({
      suppliers: state.suppliers.map((s) =>
        s.id === supplierId ? { ...s, name: newSupplierName } : s
      ),
    })),

  deleteSupplier: (supplierId) =>
    set((state) => ({
      suppliers: state.suppliers.filter((s) => s.id !== supplierId),
    })),
}));
