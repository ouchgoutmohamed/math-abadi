import React from 'react';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { AdminErrorState } from '../../components/AdminStates';
import { subjectService } from '../../../lib/firestore';
import { parseFirebaseErrorMessage } from '../../lib/utils';
import type { Subject } from '../../types';

const SubjectForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = React.useState<Omit<Subject, 'id'>>({
    name: '',
    description: '',
    isActive: true,
    order: 0,
  });
  const [isSaving, setIsSaving] = React.useState(false);
  const [isFetching, setIsFetching] = React.useState(true);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        if (id) {
          const subject = await subjectService.getSubject(id);
          if (!subject) {
            setError('Matière introuvable.');
            return;
          }

          setFormData({
            name: subject.name || '',
            description: subject.description || '',
            isActive: subject.isActive ?? true,
            order: subject.order || 0,
            createdAt: subject.createdAt,
            updatedAt: subject.updatedAt,
          });
        }
      } catch (err) {
        console.error(err);
        setError('Impossible de charger le formulaire matière.');
      } finally {
        setIsFetching(false);
      }
    };

    void fetchData();
  }, [id]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    setError('');

    try {
      await subjectService.saveSubject(id || null, formData);
      navigate('/admin/subjects');
    } catch (err) {
      console.error(err);
      setError(parseFirebaseErrorMessage(err) || 'La sauvegarde de la matière a échoué.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isFetching) {
    return (
      <div className="min-h-[320px] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-text-primary animate-spin" />
      </div>
    );
  }

  if (error && id && !formData.name) {
    return <AdminErrorState message={error} onRetry={() => navigate('/admin/subjects')} />;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-surface-strong rounded-xl transition-all text-text-secondary hover:text-primary"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-text-primary">{id ? 'Modifier la matière' : 'Ajouter une matière'}</h1>
            <p className="text-text-secondary mt-1">Utilisez cette liste pour alimenter les examens.</p>
          </div>
        </div>
        <button
          type="submit"
          disabled={isSaving}
          className="px-6 py-2 bg-primary text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-primary-hover disabled:opacity-50"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Enregistrer
        </button>
      </div>

      {error ? <AdminErrorState message={error} /> : null}

      <div className="bg-surface p-8 rounded-3xl border border-border shadow-sm space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-bold text-text-primary">Nom</label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(event) => setFormData((current) => ({ ...current, name: event.target.value }))}
            className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-text-primary">Description</label>
          <textarea
            rows={4}
            value={formData.description}
            onChange={(event) => setFormData((current) => ({ ...current, description: event.target.value }))}
            className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none resize-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-text-primary">Ordre</label>
            <input
              type="number"
              value={formData.order}
              onChange={(event) => setFormData((current) => ({ ...current, order: Number(event.target.value) || 0 }))}
              className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-text-primary">Statut</label>
            <select
              value={String(formData.isActive)}
              onChange={(event) => setFormData((current) => ({ ...current, isActive: event.target.value === 'true' }))}
              className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
        </div>
      </div>
    </form>
  );
};

export default SubjectForm;