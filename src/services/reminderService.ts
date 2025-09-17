import { supabase } from "@/integrations/supabase/client";
import { TablesInsert, TablesUpdate } from "@/integrations/supabase/types";

export interface ReminderRow {
  id: string;
  user_id: string;
  description: string | null;
  reminder_date: string; // ISO string (TIMESTAMPTZ)
  minutes_before: number;
  is_completed: boolean;
  created_at: string;
  updated_at: string;
}

export async function fetchReminders(): Promise<ReminderRow[]> {
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;
  if (!user) return [];

  const { data, error } = await supabase
    .from("reminders")
    .select("*")
    .eq("user_id", user.id)
    .order("reminder_date", { ascending: true });
  if (error) throw error;
  return (data as ReminderRow[]) || [];
}

export type CreateReminderInput = Omit<ReminderRow, "id" | "created_at" | "updated_at" | "user_id">;

export async function createReminder(input: CreateReminderInput): Promise<ReminderRow> {
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;
  if (!user) throw new Error("Usuário não autenticado");

  const payload: TablesInsert<"reminders"> = {
    user_id: user.id,
    description: input.description ?? null,
    reminder_date: input.reminder_date,
    minutes_before: input.minutes_before,
    is_completed: input.is_completed ?? false,
  } as TablesInsert<"reminders">;

  const { data, error } = await supabase
    .from("reminders")
    .insert(payload)
    .select("*")
    .single();
  if (error) throw error;
  return data as ReminderRow;
}

export async function updateReminder(id: string, updates: Partial<Omit<ReminderRow, "id" | "user_id">>): Promise<ReminderRow> {
  const { data, error } = await supabase
    .from("reminders")
    .update(updates as TablesUpdate<"reminders">)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return data as ReminderRow;
}

export async function deleteReminder(id: string): Promise<void> {
  const { error } = await supabase.from("reminders").delete().eq("id", id);
  if (error) throw error;
}


