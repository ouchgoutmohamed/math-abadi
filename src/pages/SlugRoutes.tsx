import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Skeleton } from '../components/Skeleton';
import { courseService, exerciseService } from '../lib/firestore';
import { cachedRead } from '../lib/publicCache';
import { findBySlug, parseSectionSlug } from '../lib/seoRoutes';
import { getAcademicLevel } from '../data/academicConfig';
import type { Course, Exercise } from '../admin/types';
import LevelPage from './LevelPage';
import CoursePage from './CoursePage';
import DevoirPage from './DevoirPage';

function NotFound() {
  return (
    <div className="container mx-auto px-4 py-20 text-center space-y-4">
      <p className="text-text-secondary">Cette page est introuvable.</p>
      <Link to="/curriculum" className="font-bold text-primary underline">
        Voir le programme
      </Link>
    </div>
  );
}

function Loading() {
  return (
    <div className="container mx-auto px-4 py-12 space-y-8" aria-busy="true" aria-label="Chargement">
      <Skeleton className="h-6 w-40" />
      <Skeleton className="h-12 w-2/3" />
      <Skeleton className="h-72 rounded-[40px]" />
    </div>
  );
}

/** /tronc-commun, /2eme-bac-sm… : la page du niveau (et de la filière). */
export function SectionRoute() {
  const { sectionSlug } = useParams();
  const section = parseSectionSlug(sectionSlug);
  const level = getAcademicLevel(section?.levelId);
  if (!section || !level) return <NotFound />;
  return <LevelPage key={sectionSlug} cycleId={level.cycleId} levelId={level.id} sectionFiliere={section.filiereId} />;
}

/** Trouve une leçon ou un devoir à partir de son adresse lisible. */
function useSlugItem<T extends Course | Exercise>(key: string, load: () => Promise<T[]>, sectionSlug?: string, slug?: string) {
  const [state, setState] = useState<{ item: T | null; loading: boolean }>({ item: null, loading: true });

  useEffect(() => {
    let cancelled = false;
    setState({ item: null, loading: true });
    cachedRead(key, load)
      .then((items) => {
        if (!cancelled) setState({ item: findBySlug(items || [], sectionSlug || '', slug || ''), loading: false });
      })
      .catch((error) => {
        console.error('Unable to resolve page address:', error);
        if (!cancelled) setState({ item: null, loading: false });
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, sectionSlug, slug]);

  return state;
}

/** /tronc-commun/arithmetique-dans-n */
export function LessonRoute() {
  const { sectionSlug, lessonSlug } = useParams();
  const section = parseSectionSlug(sectionSlug);
  const { item, loading } = useSlugItem<Course>(
    `courses:level:${section?.levelId}`,
    () => courseService.getCourses({ levelId: section!.levelId, includeDrafts: false }),
    sectionSlug,
    lessonSlug
  );
  if (!section) return <NotFound />;
  if (loading) return <Loading />;
  if (!item) return <NotFound />;
  return (
    <CoursePage key={item.id} cycleId={item.cycleId} levelId={item.levelId} courseId={item.id} sectionFiliere={section.filiereId} />
  );
}

/** /tronc-commun/devoirs/devoir-1-semestre-1 */
export function DevoirRoute() {
  const { sectionSlug, devoirSlug } = useParams();
  const section = parseSectionSlug(sectionSlug);
  const { item, loading } = useSlugItem<Exercise>('exercises:published', () => exerciseService.getExercises(), sectionSlug, devoirSlug);
  if (!section) return <NotFound />;
  if (loading) return <Loading />;
  if (!item) return <NotFound />;
  return <DevoirPage key={item.id} exerciseId={item.id} />;
}
