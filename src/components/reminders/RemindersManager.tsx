import React, { useMemo, useState } from 'react';
import { useReminders } from '@/context/ReminderContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Pencil, Trash2, Plus, CheckCircle2, MessageCircle } from 'lucide-react';
import ReminderModal from './ReminderModal';
import { useToast } from '@/hooks/use-toast';
import { ReminderRow } from '@/services/reminderService';

const formatDateTime = (iso: string) => {
  try {
    const d = new Date(iso);
    return d.toLocaleString('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short',
      timeZoneName: 'short',
      hourCycle: 'h23',
    });
  } catch {
    return iso;
  }
};

const RemindersManager: React.FC = () => {
  const { reminders, create, update, remove, loading, error } = useReminders();
  const { toast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [modalInitial, setModalInitial] = useState<{ id?: string; description: string | null; reminder_date: string; minutes_before: number; is_completed?: boolean } | undefined>(undefined);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [reminderToDelete, setReminderToDelete] = useState<ReminderRow | null>(null);

  const openCreateModal = () => {
    const now = new Date();
    const iso = now.toISOString();
    setModalInitial({ description: '', reminder_date: iso, minutes_before: 15, is_completed: false });
    setModalOpen(true);
  };

  const startEdit = (r: ReminderRow) => {
    setModalInitial({ id: r.id, description: r.description, reminder_date: r.reminder_date, minutes_before: r.minutes_before, is_completed: r.is_completed });
    setModalOpen(true);
  };

  const onSaveModal = async (data: { id?: string; description: string | null; reminder_date: string; minutes_before: number; is_completed?: boolean }) => {
    if (data.id) {
      await update(data.id, { description: data.description ?? null, reminder_date: data.reminder_date, minutes_before: data.minutes_before, is_completed: data.is_completed ?? false });
    } else {
      await create({ description: data.description ?? null, reminder_date: data.reminder_date, minutes_before: data.minutes_before, is_completed: data.is_completed ?? false });
    }
  };

  const handleDeleteClick = (r: ReminderRow) => {
    setReminderToDelete(r);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!reminderToDelete) return;
    try {
      await remove(reminderToDelete.id);
      toast({ title: 'Lembrete excluído', description: `O lembrete foi excluído.` });
    } catch (err: any) {
      console.error('Failed to delete reminder:', err);
      const message = err?.message || 'Não foi possível excluir o lembrete. Tente novamente.';
      toast({ title: 'Erro ao excluir', description: message, variant: 'destructive' });
    } finally {
      setDeleteModalOpen(false);
      setReminderToDelete(null);
    }
  };

  const toggleComplete = async (r: ReminderRow) => {
    try {
      await update(r.id, { is_completed: !r.is_completed });
    } catch (err: any) {
      toast({ title: 'Erro', description: 'Não foi possível atualizar o status.', variant: 'destructive' });
    }
  };

  const sortedReminders = useMemo(() => {
    return [...reminders].sort((a, b) => new Date(a.reminder_date).getTime() - new Date(b.reminder_date).getTime());
  }, [reminders]);

  return (
    <div className="grid grid-cols-1 gap-6">
      <div className="flex justify-end">
        <Button onClick={openCreateModal}><Plus className="h-4 w-4 mr-2" />Novo lembrete</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Meus lembretes</CardTitle>
        </CardHeader>
        <CardContent>
          {error && <p className="text-red-600 mb-2">{error}</p>}
          {loading ? (
            <p>Carregando...</p>
          ) : sortedReminders.length === 0 ? (
            <p className="text-gray-500">Nenhum lembrete cadastrado.</p>
          ) : (
            <div className="space-y-2">
              {sortedReminders.map(r => (
                <div key={r.id} className="flex items-center justify-between p-3 border rounded-md bg-white dark:bg-gray-800">
                  <div className="flex items-center gap-3 flex-1">
                    <button className={`p-1 rounded ${r.is_completed ? 'text-green-600' : 'text-gray-400'}`} onClick={() => toggleComplete(r)} title={r.is_completed ? 'Concluído' : 'Marcar como concluído'}>
                      <CheckCircle2 className="w-5 h-5" />
                    </button>
                    <div>
                      <div className="font-medium">{r.description || 'Sem descrição'}</div>
                      <div className="text-xs text-gray-500">{formatDateTime(r.reminder_date)} · {r.minutes_before} min antes</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button type="button" variant="outline" size="icon" onClick={() => startEdit(r)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button type="button" variant="destructive" size="icon" onClick={() => handleDeleteClick(r)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <ReminderModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        initialData={modalInitial}
        onSave={onSaveModal}
      />

      <AlertDialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este lembrete? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700 text-white">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default RemindersManager;


