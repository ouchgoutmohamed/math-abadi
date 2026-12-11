import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Languages } from 'lucide-react';
import { SEO } from '../../components/SEO';
import { OLYMPIADS_PATH } from '../../data/olympiadConfig';
import { OLYMPIAD_TEACHERS_PATH, PARENTS_FAQ, PARENTS_INTRO } from '../../data/olympiadGuides';
import { BackLink } from './OlympiadStates';

type Language = 'fr' | 'ar';

/** /olympiades/parents : cinq questions-réponses, en français et en arabe. */
const OlympiadParentsPage = () => {
  const [language, setLanguage] = useState<Language>('fr');
  const isArabic = language === 'ar';

  return (
    <div className="container mx-auto px-4 py-10 md:py-12">
      <SEO
        title="Espace parents – Olympiades de mathématiques"
        description="Olympiades de mathématiques : c’est quoi, pour qui, comment s’inscrire, comment aider son enfant à la maison et ce qu’il y gagne. En français et en arabe."
      />
      <div className="max-w-3xl mx-auto space-y-8">
        <BackLink to={OLYMPIADS_PATH}>Olympiades</BackLink>

        <header className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <h1 className="text-4xl md:text-5xl font-bold text-text-primary">
              Espace parents <span lang="ar" dir="rtl" className="text-2xl md:text-3xl text-text-secondary">فضاء الآباء</span>
            </h1>
            <div role="group" aria-label="Langue" className="inline-flex rounded-2xl border border-border bg-surface p-1">
              <Languages className="w-4 h-4 m-2 text-text-tertiary" aria-hidden="true" />
              {([
                { value: 'fr', label: 'Français' },
                { value: 'ar', label: 'العربية' },
              ] as const).map((option) => (
                <button
                  key={option.value}
                  type="button"
                  lang={option.value}
                  aria-pressed={language === option.value}
                  onClick={() => setLanguage(option.value)}
                  className={
                    language === option.value
                      ? 'px-3 py-1.5 rounded-xl bg-primary text-white text-sm font-bold'
                      : 'px-3 py-1.5 rounded-xl text-text-secondary text-sm font-bold hover:text-primary'
                  }
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </header>

        <div lang={language} dir={isArabic ? 'rtl' : 'ltr'} className="space-y-6">
          <p className="text-lg text-text-secondary">{isArabic ? PARENTS_INTRO.ar : PARENTS_INTRO.fr}</p>
          <ol className="space-y-4">
            {PARENTS_FAQ.map((item, index) => (
              <li key={item.question} className="rounded-3xl border border-border bg-surface p-5 md:p-6 space-y-3">
                <h2 className="text-xl font-bold text-text-primary">
                  {index + 1}. {isArabic ? item.questionAr : item.question}
                </h2>
                {(isArabic ? item.answerAr : item.answer).map((paragraph) => (
                  <p key={paragraph} className="text-text-secondary leading-relaxed">{paragraph}</p>
                ))}
              </li>
            ))}
          </ol>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to={`${OLYMPIADS_PATH}#par-ou-commencer`}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-2xl bg-primary text-white text-sm font-bold hover:bg-primary-hover"
          >
            <Compass className="w-4 h-4" /> {isArabic ? 'من أين أبدأ؟' : 'Par où commencer ?'}
          </Link>
          <Link
            to={OLYMPIAD_TEACHERS_PATH}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-2xl border border-border bg-surface text-sm font-bold text-text-secondary hover:border-primary hover:text-primary"
          >
            {isArabic ? 'فضاء الأساتذة' : 'Espace enseignants'}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OlympiadParentsPage;
