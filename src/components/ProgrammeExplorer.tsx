import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ChevronRight, GraduationCap } from 'lucide-react';
import { getAcademicCycles, getAcademicFilieres, getAcademicLevel, getAcademicLevels, getFiliereIds } from '../data/academicConfig';
import { getFiliereDotClass } from '../lib/filieres';
import { courseService, exerciseService } from '../lib/firestore';
import { getChapterNumber, sortLessons } from '../lib/lessons';
import { cachedRead } from '../lib/publicCache';
import { cn } from '../lib/utils';
import { SegmentedFilter } from './SegmentedFilter';
import { devoirPath, lessonPath, levelPath as sectionPath } from '../lib/seoRoutes';
import type { Course, Exercise } from '../admin/types';

/** Ce vers quoi mènent les niveaux : les leçons (Cours) ou la liste des devoirs filtrée. */
export type ExplorerTarget = 'cours' | 'devoirs';

interface ProgrammeExplorerProps {
  /**
   * menu : panneau compact du menu « Cours » ou « Devoirs » ;
   * page : page Programme (cartes) ;
   * home : les deux cycles côte à côte, sans bascule.
   */
  variant: 'menu' | 'page' | 'home';
  target?: ExplorerTarget;
  /** Menu de l'en-tête sur ordinateur : survoler un niveau montre ses leçons (ou ses devoirs) à droite. */
  showLessonPreview?: boolean;
  defaultCycleId?: string;
  onNavigate?: () => void;
  onCycleChange?: (cycleId: string) => void;
}

const cycles = getAcademicCycles()
  .filter((cycle) => cycle.isActive)
  .sort((left, right) => left.order - right.order);

function levelsOf(cycleId: string) {
  return getAcademicLevels(cycleId)
    .filter((level) => level.isActive)
    .sort((left, right) => left.order - right.order);
}

function filieresOf(levelId: string) {
  return getAcademicFilieres(levelId)
    .filter((filiere) => filiere.isActive)
    .sort((left, right) => left.order - right.order);
}

/** Adresse d'un niveau (ou d'une filière) selon la rubrique. */
export function explorerPath(target: ExplorerTarget, cycleId: string, levelId: string, filiereId = '') {
  if (target === 'devoirs') {
    const params = new URLSearchParams({ cycle: cycleId, niveau: levelId });
    if (filiereId) params.set('filiere', filiereId);
    return `/exercises?${params.toString()}`;
  }
  return sectionPath(levelId, filiereId);
}

function LevelEntry({
  cycleId,
  levelId,
  name,
  compact,
  target,
  isPreviewed,
  onPreview,
  onNavigate,
}: {
  cycleId: string;
  levelId: string;
  name: string;
  compact: boolean;
  target: ExplorerTarget;
  isPreviewed?: boolean;
  onPreview?: (levelId: string) => void;
  onNavigate?: () => void;
}) {
  const filieres = filieresOf(levelId);

  return (
    <li
      onMouseEnter={onPreview ? () => onPreview(levelId) : undefined}
      onFocus={onPreview ? () => onPreview(levelId) : undefined}
      className={cn(
        'rounded-2xl border bg-surface transition-all hover:border-primary/40 hover:shadow-sm',
        isPreviewed ? 'border-primary/40 shadow-sm' : 'border-border-light',
        compact ? 'p-3' : 'p-4'
      )}
    >
      <Link
        to={explorerPath(target, cycleId, levelId)}
        onClick={onNavigate}
        className={cn(
          'group flex items-center justify-between gap-3 font-bold text-text-primary hover:text-primary transition-colors',
          compact ? 'text-sm' : 'text-base'
        )}
      >
        <span>{name}</span>
        <ChevronRight
          className={cn(
            'w-4 h-4 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0',
            isPreviewed ? 'text-primary translate-x-0.5' : 'text-text-faint'
          )}
        />
      </Link>
      {filieres.length > 0 ? (
        <div className={cn('flex flex-wrap gap-1.5', compact ? 'mt-2' : 'mt-3')} aria-label={`Filières de ${name}`}>
          {filieres.map((filiere) => (
            <Link
              key={filiere.id}
              to={explorerPath(target, cycleId, levelId, filiere.id)}
              onClick={onNavigate}
              title={filiere.name}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-muted px-2.5 py-1 text-xs font-bold text-text-secondary hover:border-primary hover:text-primary transition-colors"
            >
              <span aria-hidden="true" className={cn('w-1.5 h-1.5 rounded-full', getFiliereDotClass(filiere.id))} />
              {compact ? filiere.shortName || filiere.name : filiere.name}
            </Link>
          ))}
        </div>
      ) : null}
    </li>
  );
}

function CycleColumn({
  cycleId,
  compact,
  target,
  previewLevelId,
  onPreview,
  onNavigate,
}: {
  cycleId: string;
  compact: boolean;
  target: ExplorerTarget;
  previewLevelId?: string;
  onPreview?: (levelId: string) => void;
  onNavigate?: () => void;
}) {
  return (
    <ul className={cn('grid gap-2', !compact && 'gap-3')}>
      {levelsOf(cycleId).map((level) => (
        <LevelEntry
          key={level.id}
          cycleId={cycleId}
          levelId={level.id}
          name={level.name}
          compact={compact}
          target={target}
          isPreviewed={previewLevelId === level.id}
          onPreview={onPreview}
          onNavigate={onNavigate}
        />
      ))}
    </ul>
  );
}

/**
 * Panneau à droite du menu « Cours » : les leçons (chapitres) du niveau survolé,
 * dans l'ordre du programme. Au lycée, une pastille par filière.
 */
function LessonPreview({ levelId, onNavigate }: { levelId: string; onNavigate?: () => void }) {
  const level = getAcademicLevel(levelId);
  const filieres = filieresOf(levelId);
  const [filiereId, setFiliereId] = useState(filieres[0]?.id || '');
  const [lessons, setLessons] = useState<Course[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLessons(null);
    setFailed(false);
    setFiliereId(filieresOf(levelId)[0]?.id || '');
    cachedRead(`courses:level:${levelId}`, () => courseService.getCourses({ levelId, includeDrafts: false }))
      .then((courses) => {
        if (!cancelled) setLessons(sortLessons((courses || []).filter((course) => course.levelId === levelId)));
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [levelId]);

  const visibleLessons = (lessons || []).filter((course) => !filiereId || getFiliereIds(course).includes(filiereId));

  return (
    <section
      aria-label={`Leçons de ${level?.name || levelId}`}
      className="w-[360px] max-h-[min(70vh,560px)] overflow-y-auto bg-surface border border-border rounded-3xl shadow-2xl p-5 space-y-4"
    >
      <div>
        <div className="text-xs font-bold uppercase tracking-widest text-text-tertiary">Leçons</div>
        <div className="font-bold text-text-primary">{level?.name || levelId}</div>
      </div>

      {filieres.length > 0 ? (
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filière">
          {filieres.map((filiere) => (
            <button
              key={filiere.id}
              type="button"
              aria-pressed={filiere.id === filiereId}
              onMouseEnter={() => setFiliereId(filiere.id)}
              onClick={() => setFiliereId(filiere.id)}
              title={filiere.name}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold transition-colors',
                filiere.id === filiereId
                  ? 'border-primary bg-primary-soft text-primary'
                  : 'border-border bg-surface-muted text-text-secondary hover:border-primary hover:text-primary'
              )}
            >
              <span aria-hidden="true" className={cn('w-1.5 h-1.5 rounded-full', getFiliereDotClass(filiere.id))} />
              {filiere.shortName || filiere.name}
            </button>
          ))}
        </div>
      ) : null}

      {failed ? (
        <p className="text-sm text-text-secondary">Impossible de charger les leçons.</p>
      ) : lessons === null ? (
        <ul className="space-y-2" aria-busy="true">
          {[0, 1, 2, 3].map((item) => (
            <li key={item} className="h-9 rounded-xl bg-surface-strong animate-pulse" />
          ))}
        </ul>
      ) : visibleLessons.length === 0 ? (
        <p className="text-sm text-text-secondary">Les leçons de ce niveau arrivent bientôt.</p>
      ) : (
        <ol className="space-y-1">
          {visibleLessons.map((course) => {
            const chapter = getChapterNumber(course);
            return (
              <li key={course.id}>
                <Link
                  to={lessonPath(course)}
                  onClick={onNavigate}
                  className="group flex items-center gap-3 rounded-xl px-2 py-1.5 text-sm font-semibold text-text-secondary hover:bg-surface-muted hover:text-primary transition-colors"
                >
                  <span
                    aria-hidden="true"
                    className="w-7 h-7 shrink-0 rounded-lg bg-primary-soft text-primary text-xs font-bold flex items-center justify-center"
                  >
                    {chapter ?? '•'}
                  </span>
                  <span className="leading-snug">
                    {chapter !== null ? <span className="sr-only">Chapitre {chapter} : </span> : null}
                    {course.title}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      )}

      <Link
        to={explorerPath('cours', level?.cycleId || '', levelId, filiereId)}
        onClick={onNavigate}
        className="flex items-center justify-center gap-1 rounded-2xl bg-surface-muted py-2.5 text-sm font-bold text-text-secondary hover:text-primary transition-colors"
      >
        Voir tout le niveau <ChevronRight className="w-4 h-4" />
      </Link>
    </section>
  );
}

/**
 * Panneau à droite du menu « Devoirs » : les devoirs du niveau survolé (Devoir n°1, n°2…),
 * avec une pastille par filière au lycée, comme pour les leçons.
 */
function DevoirPreview({ levelId, onNavigate }: { levelId: string; onNavigate?: () => void }) {
  const level = getAcademicLevel(levelId);
  const filieres = filieresOf(levelId);
  const [filiereId, setFiliereId] = useState(filieres[0]?.id || '');
  const [devoirs, setDevoirs] = useState<Exercise[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setDevoirs(null);
    setFailed(false);
    setFiliereId(filieresOf(levelId)[0]?.id || '');
    cachedRead('exercises:published', () => exerciseService.getExercises())
      .then((items) => {
        if (cancelled) return;
        setDevoirs(
          (items || [])
            .filter((item) => item.levelId === levelId)
            .sort((left, right) => left.title.localeCompare(right.title, 'fr', { numeric: true }))
        );
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [levelId]);

  const visible = (devoirs || []).filter(
    (item) => !filiereId || getFiliereIds(item).length === 0 || getFiliereIds(item).includes(filiereId)
  );

  return (
    <section
      aria-label={`Devoirs de ${level?.name || levelId}`}
      className="w-[360px] max-h-[min(70vh,560px)] overflow-y-auto bg-surface border border-border rounded-3xl shadow-2xl p-5 space-y-4"
    >
      <div>
        <div className="text-xs font-bold uppercase tracking-widest text-text-tertiary">Devoirs</div>
        <div className="font-bold text-text-primary">{level?.name || levelId}</div>
      </div>

      {filieres.length > 0 ? (
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filière">
          {filieres.map((filiere) => (
            <button
              key={filiere.id}
              type="button"
              aria-pressed={filiere.id === filiereId}
              onMouseEnter={() => setFiliereId(filiere.id)}
              onClick={() => setFiliereId(filiere.id)}
              title={filiere.name}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold transition-colors',
                filiere.id === filiereId
                  ? 'border-primary bg-primary-soft text-primary'
                  : 'border-border bg-surface-muted text-text-secondary hover:border-primary hover:text-primary'
              )}
            >
              <span aria-hidden="true" className={cn('w-1.5 h-1.5 rounded-full', getFiliereDotClass(filiere.id))} />
              {filiere.shortName || filiere.name}
            </button>
          ))}
        </div>
      ) : null}

      {failed ? (
        <p className="text-sm text-text-secondary">Impossible de charger les devoirs.</p>
      ) : devoirs === null ? (
        <ul className="space-y-2" aria-busy="true">
          {[0, 1, 2, 3].map((item) => (
            <li key={item} className="h-9 rounded-xl bg-surface-strong animate-pulse" />
          ))}
        </ul>
      ) : visible.length === 0 ? (
        <p className="text-sm text-text-secondary">Les devoirs de ce niveau arrivent bientôt.</p>
      ) : (
        <ol className="space-y-1">
          {visible.map((item) => {
            const number = item.title.match(/n°\s*(\d+)/i)?.[1];
            return (
              <li key={item.id}>
                <Link
                  to={devoirPath(item)}
                  onClick={onNavigate}
                  className="group flex items-center gap-3 rounded-xl px-2 py-1.5 text-sm font-semibold text-text-secondary hover:bg-surface-muted hover:text-primary transition-colors"
                >
                  <span
                    aria-hidden="true"
                    className="w-7 h-7 shrink-0 rounded-lg bg-secondary-soft text-secondary text-xs font-bold flex items-center justify-center"
                  >
                    {number ?? '•'}
                  </span>
                  <span className="leading-snug">{item.title}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      )}

      <Link
        to={explorerPath('devoirs', level?.cycleId || '', levelId, filiereId)}
        onClick={onNavigate}
        className="flex items-center justify-center gap-1 rounded-2xl bg-surface-muted py-2.5 text-sm font-bold text-text-secondary hover:text-primary transition-colors"
      >
        Voir tous les devoirs du niveau <ChevronRight className="w-4 h-4" />
      </Link>
    </section>
  );
}

/** Accès au programme : Collège | Lycée, puis les niveaux, puis les filières en un clic. */
export function ProgrammeExplorer({
  variant,
  target = 'cours',
  showLessonPreview = false,
  defaultCycleId,
  onNavigate,
  onCycleChange,
}: ProgrammeExplorerProps) {
  const [cycleId, setCycleId] = useState(
    cycles.some((cycle) => cycle.id === defaultCycleId) ? (defaultCycleId as string) : cycles[0]?.id || ''
  );
  const [previewLevelId, setPreviewLevelId] = useState('');
  const withPreview = showLessonPreview && variant === 'menu';

  if (variant === 'home') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {cycles.map((cycle, index) => (
          <div key={cycle.id} className="bg-surface p-6 md:p-8 rounded-[32px] border border-border shadow-sm hover:shadow-xl transition-all">
            <div className="flex items-center gap-4 mb-6">
              <div
                className={cn(
                  'w-14 h-14 rounded-2xl flex items-center justify-center shrink-0',
                  index === 0 ? 'bg-primary' : 'bg-secondary'
                )}
              >
                {index === 0 ? <GraduationCap className="text-white w-7 h-7" /> : <BookOpen className="text-white w-7 h-7" />}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-text-primary">
                  <Link to={`/curriculum?cycle=${cycle.id}`} className="hover:text-primary transition-colors">
                    {cycle.name}
                  </Link>
                </h2>
                <p className="text-text-secondary text-sm">Programme officiel marocain</p>
              </div>
            </div>
            <CycleColumn cycleId={cycle.id} compact={false} target={target} onNavigate={onNavigate} />
          </div>
        ))}
      </div>
    );
  }

  const compact = variant === 'menu';
  return (
    <div className={cn('space-y-4', !compact && 'space-y-6')}>
      <SegmentedFilter
        label="Cycle"
        size={compact ? 'sm' : 'md'}
        value={cycleId}
        onChange={(value) => {
          setCycleId(value);
          setPreviewLevelId('');
          onCycleChange?.(value);
        }}
        options={cycles.map((cycle) => ({ value: cycle.id, label: cycle.name }))}
      />
      {compact ? (
        <CycleColumn
          cycleId={cycleId}
          compact
          target={target}
          previewLevelId={withPreview ? previewLevelId : undefined}
          onPreview={withPreview ? setPreviewLevelId : undefined}
          onNavigate={onNavigate}
        />
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {levelsOf(cycleId).map((level) => (
            <LevelEntry
              key={level.id}
              cycleId={cycleId}
              levelId={level.id}
              name={level.name}
              compact={false}
              target={target}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      )}
      {withPreview && previewLevelId ? (
        // Collé au bord droit du menu (pl-2 plutôt qu'une marge : la souris ne quitte jamais le menu).
        <div className="absolute top-0 left-full pl-2">
          {target === 'devoirs' ? (
            <DevoirPreview key={previewLevelId} levelId={previewLevelId} onNavigate={onNavigate} />
          ) : (
            <LessonPreview key={previewLevelId} levelId={previewLevelId} onNavigate={onNavigate} />
          )}
        </div>
      ) : null}
    </div>
  );
}
