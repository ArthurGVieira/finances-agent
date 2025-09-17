import React, { useMemo, useState } from 'react';
import { useCategories } from '@/context/CategoryContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Pencil, Trash2, Plus } from 'lucide-react';
import IconPicker from '@/components/icons/IconPicker';
import { getLucideIconByName } from '@/components/icons/IconRegistry';
import CategoryModal from './CategoryModal';
import { CategoryRow } from '@/services/categoryService';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const CategoriesManager: React.FC = () => {
  const { categories, create, update, remove, loading, error } = useCategories();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('');
  const [color, setColor] = useState('#64748b');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [editingIcon, setEditingIcon] = useState('');
  const [editingColor, setEditingColor] = useState('#64748b');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalInitial, setModalInitial] = useState<{ id?: string; name: string; icon: string | null; color: string | null } | undefined>(undefined);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<CategoryRow | null>(null);

  const openCreateModal = () => {
    setModalInitial({ name: '', icon: null, color: '#64748b' });
    setModalOpen(true);
  };

  const startEdit = (id: string, currentName: string, currentIcon: string | null, currentColor: string | null) => {
    setModalInitial({ id, name: currentName, icon: currentIcon || null, color: currentColor || '#64748b' });
    setModalOpen(true);
  };

  const onSaveModal = async (data: { id?: string; name: string; icon: string | null; color: string | null }) => {
    if (data.id) {
      await update(data.id, data.name, data.icon, data.color);
    } else {
      await create(data.name, data.icon, data.color);
    }
  };

  const handleDeleteClick = (category: CategoryRow) => {
    setCategoryToDelete(category);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!categoryToDelete) return;
    try {
      await remove(categoryToDelete.id);
      toast({ title: 'Categoria excluída', description: `A categoria "${categoryToDelete.name}" foi excluída.` });
    } catch (err: any) {
      console.error('Failed to delete category:', err);
      const message = err?.message || 'Não foi possível excluir a categoria. Tente novamente.';
      toast({ title: 'Erro ao excluir', description: message, variant: 'destructive' });
    } finally {
      setDeleteModalOpen(false);
      setCategoryToDelete(null);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6">
      <div className="flex justify-end">
        <Button onClick={openCreateModal}><Plus className="h-4 w-4 mr-2" />Nova categoria</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Minhas categorias</CardTitle>
        </CardHeader>
        <CardContent>
          {error && <p className="text-red-600 mb-2">{error}</p>}
          {loading ? (
            <p>Carregando...</p>
          ) : categories.length === 0 ? (
            <p className="text-gray-500">Nenhuma categoria cadastrada.</p>
          ) : (
            <div className="space-y-2">
                  {categories.map(cat => (
                <div key={cat.id} className="flex items-center justify-between p-3 border rounded-md bg-white dark:bg-gray-800">
                  {editingId === cat.id ? (
                    <div className="flex-1 text-sm text-gray-500">Editando...</div>
                  ) : (
                    <div className="flex items-center gap-3 flex-1">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-md" style={{ backgroundColor: `${cat.color || '#f1f5f9'}` }}>
                        {(() => { const Icon = getLucideIconByName(cat.icon || undefined); return <Icon className="w-4 h-4" />; })()}
                      </span>
                      <div>
                        <div className="font-medium">{cat.name}</div>
                        <div className="text-xs text-gray-500">{cat.icon || 'Sem ícone'} · {cat.color || '#64748b'}</div>
                      </div>
                    </div>
                  )}
                  {editingId !== cat.id && (
                    <div className="flex items-center gap-2">
                      <Button type="button" variant="outline" size="icon" onClick={() => startEdit(cat.id, cat.name, cat.icon, cat.color)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button type="button" variant="destructive" size="icon" onClick={() => handleDeleteClick(cat)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <CategoryModal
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
              Tem certeza que deseja excluir a categoria "{categoryToDelete?.name}"?
              Esta ação não pode ser desfeita.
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

export default CategoriesManager;



