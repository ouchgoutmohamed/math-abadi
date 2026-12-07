import React from 'react';
import { Edit2, FileJson, Loader2, Plus, Search, Trash2 } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { AdminPageHeader } from '../../components/AdminPageHeader';
import { AdminEmptyState, AdminErrorState, AdminLoadingState } from '../../components/AdminStates';
import { olympiadService } from '../../../lib/firestore';
import { parseOlympiadExercisesJson } from '../../../lib/olympiadImport';
import {
  OLYMPIAD_DOCUMENT_TYPES,
  OLYMPIAD_SERIES_TYPE_ORDER,
  getOlympiadLevel,
  starsLabel,
} from '../../../data/olympiadConfig';
import { parseFirebaseErrorMessage } from '../../lib/utils';
import type { OlympiadExercise, OlympiadTheme } from '../../types';
import { INPUT_CLASS, StatusPill } from './formParts';

function themeLabel(theme: OlympiadTheme) {
  return `${getOlympiadLevel(theme.levelId)?.name || theme.levelId} · ${theme.title}`;
}

/** Collage d'une série entière en JSON, rattachée au thème choisi. */
function ImportPanel({ theme, onImported }: { theme: OlympiadTheme | null; onImported: () => void }) {
  const [json, setJson] = React.useState('');
  const [publish, setPublish] = React.useState(false);
  const [isImporting, setIsImporting] = React.useState(false);
  const [message, setMessage] = React.useState('');
  const check = React.useMemo(() => (json.trim() ? parseOlympiadExercisesJson(json) : null), [json]);

  const runImport = async () => {
    if (!theme || !check?.ok || isImporting) return;
    setIsImporting(true);
    setMessage('');
    try {
      for (const exercise of check.exercises) {
        await olympiadService.saveExercise(null, {
          ...exercise,
          themeId: theme.id,
          levelId: theme.levelId,
          domain: theme.domain,
          status: publish ? 'published' : 'draft',
        });
      }
      setMessage(`${check.exercises.length} exercice(s) importé(s) dans « ${theme.title} ».`);
      setJson('');
      onImported();
    } catch (err) {
      console.error(err);
      setMessage(parseFirebaseErrorMessage(err) || 'L’import a échoué.');
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <details className="bg-surface rounded-2xl border border-border shadow-sm p-4">
      <summary className="cursor-pointer text-sm font-bold text-text-primary inline-flex items-center gap-2">
        <FileJson className="w-4 h-4" /> Importer une série (JSON)
      </summary>
      <div className="mt-4 space-y-3">
        <p className="text-xs text-text-tertiary">
          Liste d’exercices avec <code>seriesType</code> ({OLYMPIAD_SERIES_TYPE_ORDER.join(', ')}), <code>statement</code>,{' '}
          <code>hints</code> (0 à 3), <code>solution</code>, et en option <code>title</code>, <code>stars</code>,{' '}
          <code>teacherSolution</code>, <code>grading</code>, <code>commonMistakes</code>, <code>durationMin</code>.
          {theme ? ` Thème choisi : ${themeLabel(theme)}.` : ' Choisis d’abord un thème dans le filtre ci-dessus.'}
        </p>
        <textarea
          aria-label="Exercices au format JSON"
          rows={10}
          spellCheck={false}
          value={json}
          onChange={(event) => setJson(event.target.value)}
          placeholder='[{"seriesType": "bon-depart", "stars": 1, "statement": "…", "hints": ["…"], "solution": "…"}]'
          className={`${INPUT_CLASS} font-mono text-xs`}
        />
        {check && check.ok === false ? (
          <ul role="alert" className="list-disc pl-5 text-sm text-error space-y-1">
            {check.errors.map((item) => <li key={item}>{item}</li>)}
          </ul>
        ) : null}
        {check?.ok ? (
          <p role="status" className="text-sm text-success font-bold">
            JSON valide :{' '}
            {OLYMPIAD_SERIES_TYPE_ORDER.map((type) => {
              const count = check.exercises.filter((exercise) => exercise.seriesType === type).length;
              return count ? `${count} ${OLYMPIAD_DOCUMENT_TYPES[type].label.toLowerCase()}` : '';
            })
              .filter(Boolean)
              .join(', ')}
            .
          </p>
        ) : null}
        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" checked={publish} onChange={(event) => setPublish(event.target.checked)} />
            Publier tout de suite
          </label>
          <button
            type="button"
            disabled={!theme || !check?.ok || isImporting}
            onClick={() => void runImport()}
            className="px-4 py-2 bg-primary text-white rounded-xl text-sm font-bold inline-flex items-center gap-2 hover:bg-primary-hover disabled:opacity-50"
          >
            {isImporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileJson className="w-4 h-4" />}
            Importer
          </button>
          {message ? <span role="status" className="text-sm text-text-secondary">{message}</span> : null}
        </div>
      </div>
    </details>
  );
}

const OlympiadExerciseList = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const themeId = searchParams.get('theme') || '';
  const [themes, setThemes] = React.useState<OlympiadTheme[]>([]);
  const [exercises, setExercises] = React.useState<OlympiadExercise[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState('');
  const [seriesType, setSeriesType] = React.useState('');
  const [search, setSearch] = React.useState('');

  const fetchData = React.useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const [themeData, exerciseData] = await Promise.all([
        olympiadService.getThemes({ includeDrafts: true }),
        olympiadService.getExercises({ includeDrafts: true }),
      ]);
      setThemes(themeData);
      setExercises(exerciseData);
    } catch (err) {
      console.error(err);
      setError('Impossible de charger les exercices olympiques.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const handleDelete = async (exercise: OlympiadExercise) => {
    if (!window.confirm('Supprimer cet exercice ?')) return;
    try {
      await olympiadService.deleteExercise(exercise.id);
      setExercises((current) => current.filter((item) => item.id !== exercise.id));
    } catch (err) {
      console.error(err);
      window.alert(parseFirebaseErrorMessage(err) || 'La suppression a échoué.');
    }
  };

  const themeMap = new Map(themes.map((theme) => [theme.id, theme]));
  const selectedTheme = themeMap.get(themeId) || null;
  const query = search.trim().toLowerCase();
  const themeRank = new Map(themes.map((theme, index) => [theme.id, index]));
  const filtered = exercises
    .filter(
      (exercise) =>
        (!themeId || exercise.themeId === themeId) &&
        (!seriesType || exercise.seriesType === seriesType) &&
        (!query || [exercise.title, exercise.statement].join(' ').toLowerCase().includes(query))
    )
    .sort(
      (left, right) =>
        (themeRank.get(left.themeId) ?? 9999) - (themeRank.get(right.themeId) ?? 9999) ||
        OLYMPIAD_SERIES_TYPE_ORDER.indexOf(left.seriesType) - OLYMPIAD_SERIES_TYPE_ORDER.indexOf(right.seriesType) ||
        (left.order || 0) - (right.order || 0)
    );

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Exercices olympiques"
        description="Chaque exercice a 3 couches : énoncé, indications (jusqu’à 3), correction ; plus le corrigé professeur."
        actions={
          <Link
            to={`/admin/olympiades-exercices/new${themeId ? `?theme=${themeId}` : ''}`}
            className="px-4 py-2 bg-primary text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-primary-hover"
          >
            <Plus className="w-4 h-4" /> Ajouter un exercice
          </Link>
        }
      />

      <div className="bg-surface p-4 rounded-2xl border border-border shadow-sm grid grid-cols-1 md:grid-cols-3 gap-3">
        <select
          aria-label="Thème"
          value={themeId}
          onChange={(event) => setSearchParams(event.target.value ? { theme: event.target.value } : {}, { replace: true })}
          className={`${INPUT_CLASS} py-2`}
        >
          <option value="">Tous les thèmes</option>
          {themes.map((theme) => (
            <option key={theme.id} value={theme.id}>{themeLabel(theme)}</option>
          ))}
        </select>
        <select aria-label="Type d'exercice" value={seriesType} onChange={(event) => setSeriesType(event.target.value)} className={`${INPUT_CLASS} py-2`}>
          <option value="">Tous les types</option>
          {OLYMPIAD_SERIES_TYPE_ORDER.map((type) => (
            <option key={type} value={type}>{OLYMPIAD_DOCUMENT_TYPES[type].label}</option>
          ))}
        </select>
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
          <input
            type="text"
            aria-label="Rechercher un exercice"
            placeholder="Titre ou énoncé..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className={`${INPUT_CLASS} pl-10 py-2`}
          />
        </div>
      </div>

      <ImportPanel theme={selectedTheme} onImported={() => void fetchData()} />

      <div className="bg-surface rounded-2xl border border-border shadow-sm overflow-x-auto">
        {isLoading ? <AdminLoadingState message="Chargement des exercices..." /> : null}
        {!isLoading && error ? <AdminErrorState message={error} onRetry={() => void fetchData()} /> : null}
        {!isLoading && !error && filtered.length === 0 ? <AdminEmptyState message="Aucun exercice trouvé." /> : null}
        {!isLoading && !error && filtered.length > 0 ? (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-muted border-b border-border-light">
                {['Exercice', 'Thème', 'Type', 'Couches', 'Statut'].map((label) => (
                  <th key={label} className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">{label}</th>
                ))}
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light">
              {filtered.map((exercise) => {
                const theme = themeMap.get(exercise.themeId);
                return (
                  <tr key={exercise.id} className="hover:bg-surface-muted transition-all">
                    <td className="px-6 py-4">
                      <div className="font-bold text-text-primary">
                        n°{exercise.order} {exercise.title ? `— ${exercise.title}` : ''}
                      </div>
                      <p className="text-xs text-text-secondary mt-1 line-clamp-2 max-w-md">{exercise.statement}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-text-secondary">{theme ? themeLabel(theme) : 'Thème supprimé'}</td>
                    <td className="px-6 py-4 text-sm text-text-secondary whitespace-nowrap">
                      {OLYMPIAD_DOCUMENT_TYPES[exercise.seriesType]?.label || exercise.seriesType}
                      <span className="block text-accent tracking-widest">{starsLabel(exercise.stars)}</span>
                    </td>
                    <td className="px-6 py-4 text-xs text-text-secondary whitespace-nowrap">
                      {(exercise.hints || []).length} indication(s)
                      <span className="block">{exercise.teacherSolution ? 'Corrigé prof ✓' : 'Sans corrigé prof'}</span>
                    </td>
                    <td className="px-6 py-4"><StatusPill status={exercise.status} /></td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          to={`/admin/olympiades-exercices/edit/${exercise.id}`}
                          aria-label={`Modifier l'exercice n°${exercise.order}`}
                          className="p-2 text-text-tertiary hover:text-info hover:bg-info-soft rounded-lg transition-all"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          aria-label={`Supprimer l'exercice n°${exercise.order}`}
                          onClick={() => void handleDelete(exercise)}
                          className="p-2 text-text-tertiary hover:text-error hover:bg-error-soft rounded-lg transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : null}
      </div>
    </div>
  );
};

export default OlympiadExerciseList;
