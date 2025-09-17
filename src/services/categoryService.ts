import { supabase } from "@/integrations/supabase/client";
import { TablesInsert, TablesUpdate } from "@/integrations/supabase/types";

export interface CategoryRow {
  id: string;
  user_id: string;
  name: string;
  icon: string | null;
  color: string | null;
  created_at: string;
  updated_at: string;
}

export async function fetchCategories(): Promise<CategoryRow[]> {
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;
  if (!user) return [];

  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('user_id', user.id)
    .order('name', { ascending: true });
  if (error) throw error;
  return (data as CategoryRow[]) || [];
}

export async function createCategory(input: Omit<CategoryRow, 'id' | 'created_at' | 'updated_at' | 'user_id'>): Promise<CategoryRow> {
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;
  if (!user) throw new Error('Usuário não autenticado');

  const payload: TablesInsert<'categories'> = {
    name: input.name,
    icon: input.icon ?? null,
    color: input.color ?? null,
    user_id: user.id,
  } as TablesInsert<'categories'>;

  const { data, error } = await supabase
    .from('categories')
    .insert(payload)
    .select('*')
    .single();
  if (error) throw error;
  return data as CategoryRow;
}

export async function updateCategory(id: string, updates: Partial<Omit<CategoryRow, 'id' | 'user_id'>>): Promise<CategoryRow> {
  const { data, error } = await supabase
    .from('categories')
    .update(updates as TablesUpdate<'categories'>)
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw error;
  return data as CategoryRow;
}

export async function deleteCategory(id: string): Promise<void> {
  const { error } = await supabase
    .from('categories')
    .delete()
    .eq('id', id);
  if (error) throw error;
}


