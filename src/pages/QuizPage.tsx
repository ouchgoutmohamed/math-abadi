import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Gamepad2, Loader2 } from 'lucide-react';
import { SEO } from '../components/SEO';
import { MathText } from '../components/MathText';
import { QuizGame } from '../components/QuizGame';
import { courseService, resourceService } from '../lib/firestore';
import { cachedRead } from '../lib/publicCache';
import { getRoundSize, parseQuizJson, QUIZ_MODE_LABELS, toPlainText, type QuizData } from '../lib/quiz';
import { trackQuizCompleted } from '../lib/stats';
import type { Course, Resource } from '../admin/types';

type QuizPageState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; course: Course; resource: Resource; quiz: QuizData };

const UNAVAILABLE = 'Ce jeu n’est pas disponible.';

const QuizPage = () => {
  const { cycleId, levelId, courseId, quizId } = useParams();
  const [searchParams] = useSearchParams();
  const [state, setState] = useState<QuizPageState>({ status: 'loading' });

  const filiere = searchParams.get('filiere');
  const lessonLink = `/curriculum/${cycleId}/${levelId}/course/${courseId}${filiere ? `?filiere=${encodeURIComponent(filiere)}` : ''}`;

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setState({ status: 'loading' });
      try {
        const [course, resource] = await Promise.all([
          cachedRead(`course:${courseId}`, () => courseService.getCourse(courseId!)),
          cachedRead(`resource:${quizId}`, () => resourceService.getResource(quizId!)),
        ]);

        const isAvailable =
          course &&
          course.status === 'published' &&
          course.cycleId === cycleId &&
          course.levelId === levelId &&
          resource &&
          resource.status === 'published' &&
          resource.type === 'quiz' &&
          resource.courseId === course.id;

        if (!isAvailable) {
          if (!cancelled) setState({ status: 'error', message: UNAVAILABLE });
          return;
        }

        const parsed = parseQuizJson(resource.quizJson);
        if (!cancelled) {
          setState(parsed.ok ? { status: 'ready', course, resource, quiz: parsed.quiz } : { status: 'error', message: UNAVAILABLE });
        }
      } catch (error) {
        console.error('Error fetching quiz:', error);
        if (!cancelled) setState({ status: 'error', message: 'Impossible de charger ce jeu pour le moment.' });
      }
    };

    if (courseId && quizId) {
      void load();
    }

    return () => {
      cancelled = true;
    };
  }, [courseId, quizId, cycleId, levelId]);

  const backLink = (
    <Link to={lessonLink} className="inline-flex items-center gap-2 text-sm font-bold text-text-tertiary hover:text-primary transition-colors group">
      <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
      Retour à la leçon
    </Link>
  );

  if (state.status === 'loading') {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-text-primary animate-spin" />
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div className="container mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-20 h-20 bg-surface-strong rounded-full flex items-center justify-center mx-auto">
          <Gamepad2 className="w-8 h-8 text-text-faint" />
        </div>
        <p className="text-text-secondary font-medium">{state.message}</p>
        {backLink}
      </div>
    );
  }

  const { course, resource, quiz } = state;
  const title = resource.title || quiz.title;
  const plainTitle = toPlainText(title);

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 space-y-8">
      <SEO
        title={`${plainTitle} – Jeu QCM`}
        description={`Jeu QCM « ${plainTitle} » : ${getRoundSize(quiz)} questions pour réviser « ${course.title} ».`}
      />

      <div className="max-w-2xl mx-auto space-y-4">
        {backLink}
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-secondary">
            Jeu QCM · {QUIZ_MODE_LABELS[quiz.mode]}
          </p>
          <h1 className="text-3xl md:text-4xl font-bold text-text-primary leading-tight">
            <MathText inline>{title}</MathText>
          </h1>
          <p className="text-sm text-text-secondary">Leçon : {course.title}</p>
        </div>
      </div>

      <QuizGame
        key={resource.id}
        quizId={resource.id}
        quiz={quiz}
        backLink={backLink}
        onComplete={(score, total) => trackQuizCompleted(course, resource.id, plainTitle, score, total)}
      />
    </div>
  );
};

export default QuizPage;
