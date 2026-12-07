import React, { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { Gamepad2 } from 'lucide-react';
import { MathText } from '../../components/MathText';
import { QuizGame } from '../../components/QuizGame';
import { SEO } from '../../components/SEO';
import { OLYMPIAD_QUIZ_LABELS, getOlympiadLevel, olympiadThemePath } from '../../data/olympiadConfig';
import { getRoundSize, parseQuizJson, toPlainText } from '../../lib/quiz';
import { trackQuizCompleted } from '../../lib/stats';
import { BackLink, OlympiadLoading, OlympiadNotFound } from './OlympiadStates';
import { themeStatsRef, useThemeContent } from './useOlympiadData';

/** /olympiades/beta/combinatoire/principe-des-tiroirs/jeu/ID : un jeu QCM du thème. */
const OlympiadQuizPage = () => {
  const { levelId, domain, themeSlug, quizId } = useParams();
  const level = getOlympiadLevel(levelId);
  const state = useThemeContent(level?.id, domain, themeSlug);
  const content = state.status === 'ready' ? state.content : null;

  const game = useMemo(() => {
    const resource = content?.resources.find((item) => item.id === quizId && item.type === 'quiz');
    const parsed = resource ? parseQuizJson(resource.quizJson) : null;
    return resource && parsed?.ok ? { resource, quiz: parsed.quiz } : null;
  }, [content, quizId]);

  if (!level) return <OlympiadNotFound />;
  if (state.status === 'loading') return <OlympiadLoading label="Chargement du jeu" />;
  if (!content || !game) {
    return (
      <div className="container mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-20 h-20 bg-surface-strong rounded-full flex items-center justify-center mx-auto">
          <Gamepad2 className="w-8 h-8 text-text-faint" />
        </div>
        <p className="text-text-secondary font-medium">Ce jeu n’est pas disponible.</p>
        <BackLink to={content ? olympiadThemePath(content.theme) : `/olympiades/${level.id}`}>Retour au thème</BackLink>
      </div>
    );
  }

  const { theme } = content;
  const { resource, quiz } = game;
  const title = resource.title || quiz.title;
  const plainTitle = toPlainText(title);
  const backLink = <BackLink to={olympiadThemePath(theme)}>Retour au thème</BackLink>;

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 space-y-8">
      <SEO
        title={`${plainTitle} – Jeu QCM`}
        description={`Jeu QCM « ${plainTitle} » : ${getRoundSize(quiz)} questions sur « ${theme.title} » (olympiades, niveau ${level.name}).`}
      />
      <div className="max-w-2xl mx-auto space-y-4">
        {backLink}
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-secondary">Jeu QCM · {OLYMPIAD_QUIZ_LABELS[quiz.mode]}</p>
          <h1 className="text-3xl md:text-4xl font-bold text-text-primary leading-tight">
            <MathText inline>{title}</MathText>
          </h1>
          <p className="text-sm text-text-secondary">Thème : {theme.title}</p>
        </div>
      </div>
      <QuizGame
        key={resource.id}
        quizId={resource.id}
        quiz={quiz}
        backLink={backLink}
        onComplete={(score, total) => trackQuizCompleted(themeStatsRef(theme), resource.id, plainTitle, score, total)}
      />
    </div>
  );
};

export default OlympiadQuizPage;
