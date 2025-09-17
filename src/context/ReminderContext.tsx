import React, { createContext, useContext, useEffect, useState } from 'react';
import { ReminderRow, fetchReminders, createReminder, updateReminder, deleteReminder, CreateReminderInput } from '@/services/reminderService';

type ReminderContextData = {
  reminders: ReminderRow[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  create: (input: CreateReminderInput) => Promise<void>;
  update: (id: string, updates: Partial<Omit<ReminderRow, 'id' | 'user_id'>>) => Promise<void>;
  remove: (id: string) => Promise<void>;
};

const ReminderContext = createContext<ReminderContextData>({} as ReminderContextData);

export const ReminderProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [reminders, setReminders] = useState<ReminderRow[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      setLoading(true);
      const data = await fetchReminders();
      setReminders(data);
      setError(null);
    } catch (e) {
      console.error(e);
      setError('Falha ao carregar lembretes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const refresh = async () => load();

  const create = async (input: CreateReminderInput) => {
    await createReminder(input);
    await load();
  };

  const update = async (id: string, updates: Partial<Omit<ReminderRow, 'id' | 'user_id'>>) => {
    await updateReminder(id, updates);
    await load();
  };

  const remove = async (id: string) => {
    await deleteReminder(id);
    await load();
  };

  return (
    <ReminderContext.Provider value={{ reminders, loading, error, refresh, create, update, remove }}>
      {children}
    </ReminderContext.Provider>
  );
};

export const useReminders = () => useContext(ReminderContext);


