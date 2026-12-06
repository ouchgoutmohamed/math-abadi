import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, FileText, GraduationCap, ListChecks } from 'lucide-react';
import { SEO } from '../components/SEO';
import { Skeleton } from '../components/Skeleton';
import { DevoirDocuments } from '../components/DevoirDocuments';
import { useDocumentPreview } from '../components/DocumentLink';
import { courseService, exerciseService } from '../lib/firestore';
import { cachedRead } from '../lib/publicCache';
import { devoirDescription, devoirPageTitle, devoirPath, lessonPath } from '../lib/seoRoutes';
import { getDevoirDocuments } from '../lib/devoirDocuments';
import { getFiliereDotClass } from '../lib/filieres';
import { getAcademicCycle, getAcademicFiliere, getAcademicLevel, getFiliereIds } from '../data/academicConfig';
import type { Course, Exercise } from '../admin/types';

const DIFFICULTY_CLASSES: Record<string, string> = {
  Débutant: 'bg-success-soft text-success',
  Intermédiaire: 'bg-info-soft text-info',
  Avancé: 'bg-accent-soft text-accent',
  Expert: 'bg-error-soft text-error',
};

/** Page d'un devoir : toutes ses versions (maison, surveillé 1, 2…), énoncé et corrigé, en PDF, Word, LaTeX. */
const DevoirPage = ({ exerciseId: exerciseProp }: { exerciseId?: string } = {}) => {
  const params = useParams();
  const exerciseId = exerciseProp ?? params.exerciseId;
  const navigate = useNavigate();
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [course, setCourse] = useState<Course | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const preview = useDocumentPreview('devoirs');

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      setError('');
      setCourse(null);
      try {
        const data = await cachedRead(`exercise:${exerciseId}`, () => exerciseService.getExercise(exerciseId!));
        if (cancelled) return;
        if (!data || data.status !== 'published') {
          setExercise(null);
          return;
        }
        setExercise(data);

        if (data.courseId) {
          // La leçon associée est un plus : son absence ne bloque pas la page.
          cachedRead(`course:${data.courseId}`, () => courseService.getCourse(data.courseId!))
            .then((courseData) => {
              if (!cancelled && courseData?.status === 'published') setCourse(courseData);
            })
            .catch(() => undefined);
        }
      } catch (err) {
        console.error('Error fetching devoir:', err);
        // Un devoir en brouillon est refusé par Firestore : on l'affiche comme introuvable.
        const denied = String((err as { code?: string; message?: string })?.code || (err as Error)?.message || '').includes('permission');
        if (!cancelled) {
          setExercise(null);
          if (!denied) setError('Impossible de charger ce devoir pour le moment.');
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    if (exerciseId) void load();
    return () => {
      cancelled = true;
    };
  }, [exerciseId]);

  // Ancienne adresse (/exercises/ID) : on passe à l'adresse lisible du devoir.
  useEffect(() => {
    if (!exerciseProp && exercise) navigate(devoirPath(exercise), { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exerciseProp, exercise]);

  const level = getAcademicLevel(exercise?.levelId);
  const cycleId = exercise?.cycleId || level?.cycleId || '';
  const cycle = getAcademicCycle(cycleId);
  const backParams = new URLSearchParams();
  if (cycleId) backParams.set('cycle', cycleId);
  if (exercise?.levelId) backParams.set('niveau', exercise.levelId);
  const backLink = `/exercises${backParams.toString() ? `?${backParams}` : ''}`;

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 space-y-8" aria-busy="true" aria-label="Chargement du devoir">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-12 w-2/3" />
        <Skeleton className="h-72 rounded-[40px]" />
      </div>
    );
  }

  if (error || !exercise) {
    return (
      <div className="container mx-auto px-4 py-20 text-center space-y-4">
        <SEO title="Devoir introuvable" description="Ce devoir n'est pas disponible." />
        <p className="text-text-secondary">{error || 'Ce devoir est introuvable ou n’est pas encore publié.'}</p>
        <Link to="/exercises" className="font-bold text-primary underline">
          Voir tous les devoirs
        </Link>
      </div>
    );
  }

  const filieres = getFiliereIds(exercise)
    .map((id) => getAcademicFiliere(id))
    .filter((filiere): filiere is NonNullable<typeof filiere> => Boolean(filiere));
  const documents = getDevoirDocuments(exercise);
  const courseLink = course ? lessonPath(course) : '';

  return (
    <div className="container mx-auto px-4 py-12 space-y-10">
      <SEO title={devoirPageTitle(exercise)} description={devoirDescription(exercise)} />

      <Link to={backLink} className="inline-flex items-center gap-2 text-sm font-bold text-text-secondary hover:text-primary">
        <ArrowLeft className="w-4 h-4" />
        Tous les devoirs{level ? ` · ${level.name}` : ''}
      </Link>

      <header className="space-y-5 max-w-3xl">
        <div className="flex items-center gap-2 text-secondary font-bold uppercase tracking-widest text-xs">
          <FileText className="w-4 h-4" />
          <span>Devoir</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-text-primary leading-tight">{exercise.title}</h1>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="inline-flex items-center gap-2 text-text-secondary">
            <GraduationCap className="w-4 h-4" />
            {[cycle?.name, level?.name || exercise.level].filter(Boolean).join(' • ') || 'Niveau non défini'}
          </span>
          {filieres.map((filiere) => (
            <span
              key={filiere.id}
              className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-2.5 py-1 text-xs font-bold text-text-secondary"
            >
              <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full ${getFiliereDotClass(filiere.id)}`} />
              {filiere.shortName || filiere.name}
            </span>
          ))}
          {exercise.difficulty ? (
            <span
              className={`px-3 py-1 rounded-full text-[11px] font-bold ${DIFFICULTY_CLASSES[exercise.difficulty] || 'bg-surface-strong text-text-secondary'}`}
            >
              {exercise.difficulty}
            </span>
          ) : null}
          {exercise.count ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-text-tertiary">
              <ListChecks className="w-4 h-4" />
              {exercise.count} exercice{exercise.count > 1 ? 's' : ''}
            </span>
          ) : null}
        </div>
        {exercise.description ? <p className="text-text-secondary leading-relaxed">{exercise.description}</p> : null}
        {courseLink ? (
          <Link
            to={courseLink}
            className="inline-flex items-center gap-2 rounded-2xl border border-border bg-surface px-4 py-2 text-sm font-bold text-text-primary hover:border-primary hover:text-primary transition-all"
          >
            <BookOpen className="w-4 h-4" />
            Leçon associée : {course?.title}
          </Link>
        ) : null}
      </header>

      <div className="max-w-4xl">
        <DevoirDocuments documents={documents} onOpen={preview.open} />
      </div>

      {preview.element}
    </div>
  );
};

export default DevoirPage;
