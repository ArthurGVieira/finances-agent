import React, { createContext, useContext, useEffect, useState } from 'react';
import { CategoryRow, fetchCategories, createCategory, updateCategory, deleteCategory } from '@/services/categoryService';

type CategoryContextData = {
  categories: CategoryRow[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  create: (name: string, icon: string | null, color: string | null) => Promise<void>;
  update: (id: string, name: string, icon: string | null, color: string | null) => Promise<void>;
  remove: (id: string) => Promise<void>;
};

const CategoryContext = createContext<CategoryContextData>({} as CategoryContextData);

export const CategoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      setLoading(true);
      const data = await fetchCategories();
      setCategories(data);
      setError(null);
    } catch (e) {
      console.error(e);
      setError('Falha ao carregar categorias');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const refresh = async () => load();

  const create = async (name: string, icon: string | null, color: string | null) => {
    await createCategory({ name, icon: icon ?? null, color: color ?? null } as Omit<CategoryRow, 'id' | 'created_at' | 'updated_at' | 'user_id'>);
    await load();
  };

  const update = async (id: string, name: string, icon: string | null, color: string | null) => {
    await updateCategory(id, { name, icon: icon ?? null, color: color ?? null });
    await load();
  };

  const remove = async (id: string) => {
    await deleteCategory(id);
    await load();
  };

  return (
    <CategoryContext.Provider value={{ categories, loading, error, refresh, create, update, remove }}>
      {children}
    </CategoryContext.Provider>
  );
};

export const useCategories = () => useContext(CategoryContext);



