import React from 'react';
import { FilePlus2, Gamepad2, ListChecks, Loader2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AdminErrorState } from '../../components/AdminStates';
import { olympiadService } from '../../../lib/firestore';
import {
  OLYMPIAD_COMPETITIONS,
  OLYMPIAD_DOMAINS,
  OLYMPIAD_LEVELS,
  OLYMPIAD_STARS,
  getOlympiadLevel,
  starsLabel,
  type OlympiadCompetition,
  type OlympiadDomain,
  type OlympiadLevelId,
  type OlympiadStars,
} from '../../../data/olympiadConfig';
import { parseFirebaseErrorMessage } from '../../lib/utils';
import type { OlympiadTheme } from '../../types';
import { Field, FormHeader, INPUT_CLASS, TEXTAREA_CLASS, splitList } from './formParts';

type FormState = Omit<OlympiadTheme, 'id' | 'keywords'> & { keywordsText: string };

const EMPTY: FormState = {
  title: '',
  titleAr: '',
  levelId: 'beta',
  domain: 'algebre',
  order: 1,
  stars: 2,
  keywordsText: '',
  competitions: [],
  summary: '',
  relatedThemeIds: [],
  sessions: 2,
  teacherNotes: '',
  status: 'draft',
};

const ThemeForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = React.useState<FormState>(EMPTY);
  const [allThemes, setAllThemes] = React.useState<OlympiadTheme[]>([]);
  const [isFetching, setIsFetching] = React.useState(true);
  const [isSaving, setIsSaving] = React.useState(false);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    const load = async () => {
      try {
        const themes = await olympiadService.getThemes({ includeDrafts: true });
        setAllThemes(themes);
        if (!id) {
          // Nouveau thème : à la suite des thèmes du même niveau et du même domaine.
          const next = themes.filter((theme) => theme.levelId === EMPTY.levelId && theme.domain === EMPTY.domain).length + 1;
          setForm((current) => ({ ...current, order: next }));
          return;
        }
        const theme = themes.find((item) => item.id === id) || (await olympiadService.getTheme(id));
        if (!theme) {
          setError('Thème introuvable.');
          return;
        }
        const { keywords, id: _id, ...rest } = theme;
        setForm({ ...EMPTY, ...rest, keywordsText: (keywords || []).join(', ') });
      } catch (err) {
        console.error(err);
        setError('Impossible de charger le formulaire du thème.');
      } finally {
        setIsFetching(false);
      }
    };
    void load();
  }, [id]);

  const level = getOlympiadLevel(form.levelId);
  const domains = level?.domains || [];
  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((current) => ({ ...current, [key]: value }));

  const toggleIn = <T,>(list: T[] | undefined, value: T) =>
    (list || []).includes(value) ? (list || []).filter((item) => item !== value) : [...(list || []), value];

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isSaving) return;
    setError('');
    if (!form.title.trim()) {
      setError('Le titre est obligatoire.');
      return;
    }
    if (!domains.includes(form.domain)) {
      setError('Choisis un domaine de ce niveau.');
      return;
    }
    const slugTaken = allThemes.some(
      (theme) =>
        theme.id !== id &&
        theme.levelId === form.levelId &&
        theme.domain === form.domain &&
        theme.title.trim().toLowerCase() === form.title.trim().toLowerCase()
    );
    if (slugTaken) {
      setError('Un thème du même niveau et du même domaine porte déjà ce titre : son adresse serait la même.');
      return;
    }

    setIsSaving(true);
    try {
      const { keywordsText, ...rest } = form;
      const savedId = await olympiadService.saveTheme(id || null, {
        ...rest,
        title: form.title.trim(),
        titleAr: form.titleAr?.trim() || '',
        keywords: splitList(keywordsText),
        order: Number(form.order) || 0,
        sessions: Number(form.sessions) || 0,
        relatedThemeIds: (form.relatedThemeIds || []).filter((themeId) => themeId !== id),
      });
      navigate(id ? '/admin/olympiades-themes' : `/admin/olympiades-themes/edit/${savedId}`);
    } catch (err) {
      console.error(err);
      setError(parseFirebaseErrorMessage(err) || 'La sauvegarde du thème a échoué.');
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

  const otherThemes = allThemes.filter((theme) => theme.id !== id);

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl mx-auto">
      <FormHeader
        title={id ? 'Modifier le thème' : 'Ajouter un thème olympique'}
        description="Niveau, domaine, difficulté et mots-clés. Les documents et les exercices se rattachent ensuite au thème."
        isSaving={isSaving}
      />

      {error ? <AdminErrorState message={error} /> : null}

      {id ? (
        <div className="flex flex-wrap gap-3">
          <Link to={`/admin/resources/new?section=olympiades&theme=${id}`} className="px-4 py-2 rounded-xl border border-border bg-surface text-sm font-bold inline-flex items-center gap-2 hover:border-primary">
            <FilePlus2 className="w-4 h-4" /> Ajouter un document (PDF, Word, LaTeX)
          </Link>
          <Link to={`/admin/resources/new?section=olympiades&theme=${id}&type=quiz`} className="px-4 py-2 rounded-xl border border-border bg-surface text-sm font-bold inline-flex items-center gap-2 hover:border-primary">
            <Gamepad2 className="w-4 h-4" /> Ajouter un jeu QCM
          </Link>
          <Link to={`/admin/olympiades-exercices?theme=${id}`} className="px-4 py-2 rounded-xl border border-border bg-surface text-sm font-bold inline-flex items-center gap-2 hover:border-primary">
            <ListChecks className="w-4 h-4" /> Exercices du thème
          </Link>
        </div>
      ) : null}

      <div className="bg-surface p-8 rounded-3xl border border-border shadow-sm space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Field label="Titre" htmlFor="theme-title">
            <input id="theme-title" required value={form.title} onChange={(event) => update('title', event.target.value)} className={INPUT_CLASS} />
          </Field>
          <Field label="Titre en arabe" htmlFor="theme-title-ar">
            <input id="theme-title-ar" dir="rtl" lang="ar" value={form.titleAr || ''} onChange={(event) => update('titleAr', event.target.value)} className={INPUT_CLASS} />
          </Field>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Field label="Niveau" htmlFor="theme-level">
            <select
              id="theme-level"
              value={form.levelId}
              onChange={(event) => {
                const levelId = event.target.value as OlympiadLevelId;
                const levelDomains = getOlympiadLevel(levelId)?.domains || [];
                setForm((current) => ({ ...current, levelId, domain: levelDomains.includes(current.domain) ? current.domain : levelDomains[0] }));
              }}
              className={INPUT_CLASS}
            >
              {OLYMPIAD_LEVELS.map((item) => (
                <option key={item.id} value={item.id}>{item.name} ({item.classes})</option>
              ))}
            </select>
          </Field>
          <Field label="Domaine" htmlFor="theme-domain">
            <select id="theme-domain" value={form.domain} onChange={(event) => update('domain', event.target.value as OlympiadDomain)} className={INPUT_CLASS}>
              {domains.map((domain) => (
                <option key={domain} value={domain}>{OLYMPIAD_DOMAINS[domain].label}</option>
              ))}
            </select>
          </Field>
          <Field label="Ordre dans le domaine" htmlFor="theme-order">
            <input id="theme-order" type="number" min={0} value={form.order} onChange={(event) => update('order', Number(event.target.value))} className={INPUT_CLASS} />
          </Field>
          <Field label="Difficulté" htmlFor="theme-stars">
            <select id="theme-stars" value={form.stars} onChange={(event) => update('stars', Number(event.target.value) as OlympiadStars)} className={INPUT_CLASS}>
              {OLYMPIAD_STARS.map((stars) => (
                <option key={stars} value={stars}>{starsLabel(stars)}</option>
              ))}
            </select>
          </Field>
        </div>

        <Field label="Mots-clés (séparés par des virgules)" htmlFor="theme-keywords" hint="Affichés sous le titre, comme pour une leçon.">
          <input
            id="theme-keywords"
            value={form.keywordsText}
            onChange={(event) => update('keywordsText', event.target.value)}
            placeholder="principe des tiroirs, pigeonhole, existence"
            className={INPUT_CLASS}
          />
        </Field>

        <fieldset className="space-y-2">
          <legend className="text-sm font-bold text-text-primary">Compétitions visées</legend>
          <div className="flex flex-wrap gap-2">
            {(Object.entries(OLYMPIAD_COMPETITIONS) as Array<[OlympiadCompetition, string]>).map(([value, label]) => (
              <label key={value} className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-border-light bg-surface-muted text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.competitions.includes(value)}
                  onChange={() => update('competitions', toggleIn(form.competitions, value))}
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Field label="Présentation (2 lignes, LaTeX entre $…$)" htmlFor="theme-summary" className="md:col-span-3">
            <textarea id="theme-summary" rows={3} value={form.summary || ''} onChange={(event) => update('summary', event.target.value)} className={INPUT_CLASS} />
          </Field>
          <Field label="Durée (séances)" htmlFor="theme-sessions">
            <input id="theme-sessions" type="number" min={0} value={form.sessions || 0} onChange={(event) => update('sessions', Number(event.target.value))} className={INPUT_CLASS} />
          </Field>
        </div>

        <Field label="Conseils pour animer la séance (onglet Professeur)" htmlFor="theme-notes">
          <textarea id="theme-notes" rows={4} value={form.teacherNotes || ''} onChange={(event) => update('teacherNotes', event.target.value)} className={TEXTAREA_CLASS} />
        </Field>

        <fieldset className="space-y-2">
          <legend className="text-sm font-bold text-text-primary">Thèmes liés</legend>
          {otherThemes.length === 0 ? (
            <p className="text-xs text-text-tertiary">Aucun autre thème pour l’instant.</p>
          ) : (
            <div className="max-h-56 overflow-y-auto rounded-xl border border-border-light p-3 grid grid-cols-1 md:grid-cols-2 gap-1">
              {otherThemes.map((theme) => (
                <label key={theme.id} className="inline-flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={(form.relatedThemeIds || []).includes(theme.id)}
                    onChange={() => update('relatedThemeIds', toggleIn(form.relatedThemeIds, theme.id))}
                  />
                  <span>
                    {theme.title} <span className="text-text-tertiary">({getOlympiadLevel(theme.levelId)?.name})</span>
                  </span>
                </label>
              ))}
            </div>
          )}
        </fieldset>

        <Field label="Statut" htmlFor="theme-status" className="max-w-xs">
          <select id="theme-status" value={form.status} onChange={(event) => update('status', event.target.value as FormState['status'])} className={INPUT_CLASS}>
            <option value="draft">Brouillon</option>
            <option value="published">Publié</option>
          </select>
        </Field>
      </div>
    </form>
  );
};

export default ThemeForm;
