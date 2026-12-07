import React from 'react';
import { Edit2, ExternalLink, ListChecks, Plus, Search, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdminPageHeader } from '../../components/AdminPageHeader';
import { AdminEmptyState, AdminErrorState, AdminLoadingState } from '../../components/AdminStates';
import { olympiadService } from '../../../lib/firestore';
import {
  OLYMPIAD_DOMAINS,
  OLYMPIAD_LEVELS,
  getOlympiadLevel,
  olympiadThemePath,
  starsLabel,
} from '../../../data/olympiadConfig';
import { parseFirebaseErrorMessage } from '../../lib/utils';
import type { OlympiadTheme } from '../../types';
import { INPUT_CLASS, StatusPill } from './formParts';

const ThemeList = () => {
  const [themes, setThemes] = React.useState<OlympiadTheme[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState('');
  const [levelId, setLevelId] = React.useState('');
  const [domain, setDomain] = React.useState('');
  const [status, setStatus] = React.useState('');
  const [search, setSearch] = React.useState('');

  const fetchData = React.useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      setThemes(await olympiadService.getThemes({ includeDrafts: true }));
    } catch (err) {
      console.error(err);
      setError('Impossible de charger les thèmes olympiques.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const handleDelete = async (theme: OlympiadTheme) => {
    if (!window.confirm(`Supprimer le thème « ${theme.title} » ?`)) return;
    try {
      await olympiadService.deleteTheme(theme.id);
      setThemes((current) => current.filter((item) => item.id !== theme.id));
    } catch (err) {
      console.error(err);
      window.alert(parseFirebaseErrorMessage(err) || 'La suppression du thème a échoué.');
    }
  };

  const query = search.trim().toLowerCase();
  const filtered = themes.filter(
    (theme) =>
      (!levelId || theme.levelId === levelId) &&
      (!domain || theme.domain === domain) &&
      (!status || theme.status === status) &&
      (!query || [theme.title, theme.titleAr, ...(theme.keywords || [])].join(' ').toLowerCase().includes(query))
  );

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Thèmes olympiques"
        description="Chaque thème est l’équivalent d’une leçon : documents (PDF, Word, LaTeX), exercices en 3 couches et jeux QCM."
        actions={
          <Link
            to="/admin/olympiades-themes/new"
            className="px-4 py-2 bg-primary text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-primary-hover"
          >
            <Plus className="w-4 h-4" /> Ajouter un thème
          </Link>
        }
      />

      <div className="bg-surface p-4 rounded-2xl border border-border shadow-sm grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
          <input
            type="text"
            aria-label="Rechercher un thème"
            placeholder="Titre ou mot-clé..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className={`${INPUT_CLASS} pl-10 py-2`}
          />
        </div>
        <select aria-label="Niveau" value={levelId} onChange={(event) => setLevelId(event.target.value)} className={`${INPUT_CLASS} py-2`}>
          <option value="">Tous les niveaux</option>
          {OLYMPIAD_LEVELS.map((level) => (
            <option key={level.id} value={level.id}>{level.name}</option>
          ))}
        </select>
        <select aria-label="Domaine" value={domain} onChange={(event) => setDomain(event.target.value)} className={`${INPUT_CLASS} py-2`}>
          <option value="">Tous les domaines</option>
          {Object.entries(OLYMPIAD_DOMAINS).map(([value, item]) => (
            <option key={value} value={value}>{item.label}</option>
          ))}
        </select>
        <select aria-label="Statut" value={status} onChange={(event) => setStatus(event.target.value)} className={`${INPUT_CLASS} py-2`}>
          <option value="">Tous les statuts</option>
          <option value="published">Publié</option>
          <option value="draft">Brouillon</option>
        </select>
      </div>

      <div className="bg-surface rounded-2xl border border-border shadow-sm overflow-x-auto">
        {isLoading ? <AdminLoadingState message="Chargement des thèmes..." /> : null}
        {!isLoading && error ? <AdminErrorState message={error} onRetry={() => void fetchData()} /> : null}
        {!isLoading && !error && filtered.length === 0 ? <AdminEmptyState message="Aucun thème trouvé." /> : null}
        {!isLoading && !error && filtered.length > 0 ? (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-muted border-b border-border-light">
                {['Thème', 'Niveau', 'Domaine', 'Difficulté', 'Statut'].map((label) => (
                  <th key={label} className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">{label}</th>
                ))}
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light">
              {filtered.map((theme) => (
                <tr key={theme.id} className="hover:bg-surface-muted transition-all">
                  <td className="px-6 py-4">
                    <div className="font-bold text-text-primary">
                      {theme.order ? `${theme.order}. ` : ''}
                      {theme.title}
                    </div>
                    {theme.keywords?.length ? <p className="text-xs text-text-secondary mt-1">{theme.keywords.join(' · ')}</p> : null}
                  </td>
                  <td className="px-6 py-4 text-sm text-text-secondary">{getOlympiadLevel(theme.levelId)?.name || theme.levelId}</td>
                  <td className="px-6 py-4 text-sm text-text-secondary">{OLYMPIAD_DOMAINS[theme.domain]?.label || theme.domain}</td>
                  <td className="px-6 py-4 text-sm text-accent tracking-widest">{starsLabel(theme.stars)}</td>
                  <td className="px-6 py-4"><StatusPill status={theme.status} /></td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      {theme.status === 'published' ? (
                        <a
                          href={olympiadThemePath(theme)}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Voir « ${theme.title} » sur le site`}
                          className="p-2 text-text-tertiary hover:text-primary hover:bg-primary-soft rounded-lg transition-all"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      ) : null}
                      <Link
                        to={`/admin/olympiades-exercices?theme=${theme.id}`}
                        aria-label={`Exercices de « ${theme.title} »`}
                        className="p-2 text-text-tertiary hover:text-primary hover:bg-primary-soft rounded-lg transition-all"
                      >
                        <ListChecks className="w-4 h-4" />
                      </Link>
                      <Link
                        to={`/admin/olympiades-themes/edit/${theme.id}`}
                        aria-label={`Modifier « ${theme.title} »`}
                        className="p-2 text-text-tertiary hover:text-info hover:bg-info-soft rounded-lg transition-all"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        aria-label={`Supprimer « ${theme.title} »`}
                        onClick={() => void handleDelete(theme)}
                        className="p-2 text-text-tertiary hover:text-error hover:bg-error-soft rounded-lg transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </div>
    </div>
  );
};

export default ThemeList;
