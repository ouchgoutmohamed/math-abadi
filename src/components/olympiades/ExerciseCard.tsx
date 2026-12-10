import React, { useId, useState } from 'react';
import { CheckCircle2, ExternalLink, Eye, Lightbulb, Timer } from 'lucide-react';
import type { OlympiadExercise } from '../../admin/types';
import { OLYMPIAD_COMPETITIONS } from '../../data/olympiadConfig';
import { readExerciseResults, setExerciseResult, type ExerciseResult } from '../../lib/olympiadProgress';
import { trackExerciseLayer } from '../../lib/stats';
import { cn } from '../../lib/utils';
import { MathText } from '../MathText';
import { DocumentTypeBadge, StarsBadge } from './OlympiadBadges';

interface ExerciseCardProps {
  exercise: OlympiadExercise;
  /** Numéro affiché (« Exercice 3 »). */
  number: number;
  /** Boutons « J’ai réussi seul » / « Réussi avec indication » (masqués dans un test blanc, noté à part). */
  selfAssessment?: boolean;
}

const LAYER_BUTTON =
  'min-h-[44px] px-4 py-2 rounded-2xl text-sm font-bold inline-flex items-center gap-2 border transition-all';

/**
 * Carte d'un exercice en 3 couches : l'énoncé est visible, l'indication et la correction
 * sont fermées par défaut pour que l'élève cherche d'abord seul. Les indications s'ouvrent
 * une par une ; la correction demande une confirmation si aucune indication n'a été lue.
 */
export function ExerciseCard({ exercise, number, selfAssessment = true }: ExerciseCardProps) {
  const baseId = useId();
  const hints = (exercise.hints || []).map((hint) => hint.trim()).filter(Boolean);
  const isFlash = exercise.seriesType === 'ardoise';
  const [openHints, setOpenHints] = useState(0);
  const [solutionState, setSolutionState] = useState<'closed' | 'confirm' | 'open'>('closed');
  const [result, setResult] = useState<ExerciseResult | null>(() =>
    typeof window === 'undefined' ? null : readExerciseResults()[exercise.id] || null
  );

  const openNextHint = () => {
    const next = Math.min(openHints + 1, hints.length);
    setOpenHints(next);
    // L'élève a choisi l'indication : la question « Tu as cherché… ? » n'a plus lieu d'être.
    setSolutionState((current) => (current === 'confirm' ? 'closed' : current));
    trackExerciseLayer(exercise, 'hint', { hintNumber: next });
  };

  const openSolution = () => {
    setSolutionState('open');
    trackExerciseLayer(exercise, 'solution', { afterHint: openHints > 0 });
  };

  const askSolution = () => {
    if (solutionState === 'open') {
      setSolutionState('closed');
      return;
    }
    // Ardoise : réponse courte, pas de confirmation.
    if (!isFlash && hints.length > 0 && openHints === 0) {
      setSolutionState('confirm');
      return;
    }
    openSolution();
  };

  const chooseResult = (value: ExerciseResult) => {
    const next = result === value ? null : value;
    setResult(next);
    setExerciseResult(exercise.id, next);
  };

  const solutionId = `${baseId}-solution`;
  const sourceLabel = [exercise.competition ? OLYMPIAD_COMPETITIONS[exercise.competition] : '', exercise.year || '']
    .filter(Boolean)
    .join(' ');

  return (
    <article
      aria-labelledby={`${baseId}-title`}
      className="bg-surface rounded-[32px] border border-border shadow-sm overflow-hidden"
    >
      <header className="px-5 md:px-8 pt-5 md:pt-7 flex flex-wrap items-center gap-2">
        <DocumentTypeBadge type={exercise.seriesType} />
        <h3 id={`${baseId}-title`} className="text-lg font-bold text-text-primary mr-auto">
          {isFlash ? `Question ${number}` : `Exercice ${number}`}
          {exercise.title ? <span className="font-normal text-text-secondary"> — {exercise.title}</span> : null}
        </h3>
        {!isFlash ? <StarsBadge stars={exercise.stars} /> : null}
        {exercise.durationMin ? (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-text-tertiary">
            <Timer className="w-3.5 h-3.5" /> {exercise.durationMin} min
          </span>
        ) : null}
      </header>

      <div className="px-5 md:px-8 py-5 text-text-primary">
        <MathText>{exercise.statement}</MathText>
        {sourceLabel || exercise.sourceUrl ? (
          <p className="mt-3 text-xs text-text-tertiary flex flex-wrap items-center gap-2">
            {sourceLabel ? <span>Source : {sourceLabel}</span> : null}
            {exercise.sourceUrl ? (
              <a href={exercise.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-bold text-primary underline">
                Sujet officiel <ExternalLink className="w-3 h-3" />
              </a>
            ) : null}
          </p>
        ) : null}
      </div>

      <div className="px-5 md:px-8 pb-5 md:pb-7 space-y-4">
        {hints.slice(0, openHints).map((hint, index) => (
          <div key={index} className="rounded-2xl border border-warning/30 bg-warning-soft p-4">
            <p className="text-xs font-bold uppercase tracking-widest text-warning mb-2 flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4" />
              {hints.length > 1 ? `Indication ${index + 1}` : 'Indication'}
            </p>
            <MathText className="text-sm text-text-primary">{hint}</MathText>
          </div>
        ))}

        <div className="flex flex-wrap gap-3">
          {hints.length > 0 && openHints < hints.length ? (
            <button
              type="button"
              onClick={openNextHint}
              className={cn(LAYER_BUTTON, 'border-warning/40 text-warning hover:bg-warning-soft')}
            >
              <Lightbulb className="w-4 h-4" />
              {openHints === 0
                ? 'Voir l’indication'
                : `Indication suivante (${openHints + 1}/${hints.length})`}
            </button>
          ) : null}
          {exercise.solution?.trim() ? (
            <button
              type="button"
              aria-expanded={solutionState === 'open'}
              aria-controls={solutionId}
              onClick={askSolution}
              className={cn(LAYER_BUTTON, 'border-success/40 text-success hover:bg-success-soft')}
            >
              <Eye className="w-4 h-4" />
              {solutionState === 'open' ? (isFlash ? 'Masquer la réponse' : 'Masquer la correction') : isFlash ? 'Voir la réponse' : 'Voir la correction'}
            </button>
          ) : null}
        </div>

        {solutionState === 'confirm' ? (
          <div role="alertdialog" aria-label="Confirmer l'ouverture de la correction" className="rounded-2xl border border-border bg-surface-muted p-4 space-y-3">
            <p className="text-sm text-text-primary font-bold">Tu as cherché au moins 5 minutes ?</p>
            <p className="text-sm text-text-secondary">Une indication peut suffire pour avancer seul.</p>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={openNextHint} className={cn(LAYER_BUTTON, 'border-warning/40 text-warning hover:bg-warning-soft')}>
                <Lightbulb className="w-4 h-4" /> Voir d’abord l’indication
              </button>
              <button type="button" onClick={openSolution} className={cn(LAYER_BUTTON, 'border-success/40 text-success hover:bg-success-soft')}>
                Oui, je veux la correction
              </button>
            </div>
          </div>
        ) : null}

        {solutionState === 'open' ? (
          <div id={solutionId} className="rounded-2xl border border-success/30 bg-success-soft p-4">
            <p className="text-xs font-bold uppercase tracking-widest text-success mb-2 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              {isFlash ? 'Réponse' : 'Correction'}
            </p>
            <MathText className="text-sm text-text-primary">{exercise.solution}</MathText>
          </div>
        ) : null}

        {!isFlash && selfAssessment ? (
          <fieldset className="pt-2 flex flex-wrap items-center gap-2 text-sm">
            <legend className="sr-only">Mon résultat pour cet exercice</legend>
            {([
              { value: 'seul', label: 'J’ai réussi seul' },
              { value: 'indication', label: 'Réussi avec indication' },
            ] as const).map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={result === option.value}
                onClick={() => chooseResult(option.value)}
                className={cn(
                  'px-3 py-1.5 rounded-full border text-xs font-bold transition-all',
                  result === option.value ? 'bg-primary text-white border-primary' : 'border-border text-text-secondary hover:border-primary'
                )}
              >
                {result === option.value ? '✓ ' : ''}
                {option.label}
              </button>
            ))}
          </fieldset>
        ) : null}
      </div>
    </article>
  );
}
