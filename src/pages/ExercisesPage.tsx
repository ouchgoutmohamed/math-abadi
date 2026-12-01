import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { AlertCircle, FileCheck2, FileText, GraduationCap, RotateCcw, Search } from 'lucide-react';
import { SEO } from '../components/SEO';
import { Skeleton } from '../components/Skeleton';
import { AcademicFilter, matchesAcademicSelection, resolveCycleId, useAcademicSelection } from '../components/AcademicFilter';
import { DocumentLink, useDocumentPreview } from '../components/DocumentLink';
import { DocumentThumbnail } from '../components/DocumentThumbnail';
import { getDrivePreviewUrl } from '../lib/driveFiles';
import { exerciseService } from '../lib/firestore';
import { cachedRead } from '../lib/publicCache';
import { getFiliereDotClass } from '../lib/filieres';
import { getAcademicCycle, getAcademicFiliere, getAcademicLevel, getFiliereIds } from '../data/academicConfig';
import type { Exercise } from '../admin/types';

const DIFFICULTY_CLASSES: Record<string, string> = {
  Débutant: 'bg-success-soft text-success',
  Intermédiaire: 'bg-info-soft text-info',
  Avancé: 'bg-accent-soft text-accent',
  Expert: 'bg-error-soft text-error',
};

const ExercisesPage = () => {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');
  const [selection, setSelection] = useAcademicSelection();
  const preview = useDocumentPreview('devoirs');

  useEffect(() => {
    void fetchExercises();
  }, []);

  const fetchExercises = async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await cachedRead('exercises:published', () => exerciseService.getExercises());
      setExercises(data || []);
    } catch (error) {
      console.error('Error fetching exercises:', error);
      setError('Impossible de charger les devoirs publiés.');
    } finally {
      setIsLoading(false);
    }
  };

  const searchValue = searchQuery.trim().toLowerCase();
  const filteredExercises = exercises
    .filter((exercise) => {
      if (!matchesAcademicSelection(exercise, selection)) return false;
      if (!searchValue) return true;
      const level = getAcademicLevel(exercise.levelId);
      const filiereLabels = getFiliereIds(exercise).map((id) => getAcademicFiliere(id)?.name || '');
      return [exercise.title, exercise.description, level?.name || exercise.level, exercise.difficulty, ...filiereLabels]
        .join(' ')
        .toLowerCase()
        .includes(searchValue);
    })
    .sort((left, right) => {
      const levelOrder = (getAcademicLevel(left.levelId)?.order || 99) - (getAcademicLevel(right.levelId)?.order || 99);
      return levelOrder || left.title.localeCompare(right.title, 'fr');
    });

  const hasActiveFilter = Boolean(searchValue || selection.cycleId);
  const resetFilters = () => {
    setSearchQuery('');
    setSelection({ cycleId: '', levelId: '', filiereId: '' });
  };

  return (
    <div className="container mx-auto px-4 py-12 space-y-10">
      <SEO
        title="Devoirs de Mathématiques"
        description="Banque de devoirs de mathématiques corrigés pour tous les niveaux du collège et du lycée au Maroc."
      />

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-secondary font-bold uppercase tracking-widest text-xs mb-4">
            <FileText className="w-4 h-4" />
            <span>Devoirs</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-text-primary">Devoirs corrigés</h1>
          <p className="text-text-secondary mt-4 max-w-xl leading-relaxed">
            Choisis ton cycle, ton niveau et ta filière : chaque devoir est accompagné de son sujet et de son corrigé détaillé.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
            <input
              type="text"
              placeholder="Rechercher un devoir..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="pl-10 pr-4 py-3 bg-surface border border-border rounded-2xl text-sm focus:ring-2 focus:ring-primary transition-all w-full sm:w-72 outline-none shadow-sm"
            />
          </div>
          <button
            type="button"
            onClick={resetFilters}
            disabled={!hasActiveFilter}
            className="px-5 py-3 bg-surface border border-border rounded-2xl text-sm font-bold hover:bg-surface-muted transition-all shadow-sm inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-default"
          >
            <RotateCcw className="w-4 h-4" />
            Réinitialiser
          </button>
        </div>
      </div>

      {!isLoading && !error && exercises.length > 0 ? (
        <AcademicFilter items={exercises} selection={selection} onChange={setSelection} />
      ) : null}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy="true" aria-label="Chargement des devoirs">
          {[0, 1, 2].map((item) => (
            <Skeleton key={item} className="h-56 rounded-[32px]" />
          ))}
        </div>
      ) : error ? (
        <div className="py-20 text-center space-y-4">
          <div className="w-20 h-20 bg-error-soft rounded-full flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8 text-error" />
          </div>
          <p className="text-text-secondary">{error}</p>
          <button onClick={() => void fetchExercises()} className="text-text-primary font-bold underline">
            Réessayer
          </button>
        </div>
      ) : exercises.length === 0 ? (
        <div className="py-16 px-6 text-center bg-surface rounded-[32px] border border-dashed border-border space-y-3">
          <p className="text-lg font-bold text-text-primary">Les devoirs corrigés seront bientôt disponibles.</p>
          <p className="text-sm text-text-secondary">Revenez bientôt : les sujets et leurs corrigés sont en préparation.</p>
        </div>
      ) : filteredExercises.length > 0 ? (
        <>
          <p className="text-sm font-bold text-text-tertiary">
            {filteredExercises.length} devoir{filteredExercises.length > 1 ? 's' : ''}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredExercises.map((exercise, index) => {
              const level = getAcademicLevel(exercise.levelId);
              const cycle = getAcademicCycle(resolveCycleId(exercise));
              const filieres = getFiliereIds(exercise)
                .map((id) => getAcademicFiliere(id))
                .filter((filiere): filiere is NonNullable<typeof filiere> => Boolean(filiere));

              return (
                <motion.article
                  key={exercise.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index, 8) * 0.04 }}
                  className="bg-surface p-6 rounded-[32px] border border-border hover:border-primary hover:shadow-lg transition-all flex flex-col"
                >
                  <div className="flex items-start justify-between gap-3 mb-5">
                    {getDrivePreviewUrl(exercise.fileUrl) ? (
                      <DocumentThumbnail
                        url={exercise.fileUrl}
                        onOpen={() =>
                          preview.open({
                            title: exercise.title,
                            subtitle: 'Sujet',
                            previewUrl: getDrivePreviewUrl(exercise.fileUrl) as string,
                            downloadUrl: exercise.fileUrl as string,
                          })
                        }
                      />
                    ) : (
                      <div className="w-12 h-12 bg-primary-soft text-primary rounded-2xl flex items-center justify-center">
                        <FileText className="w-6 h-6" />
                      </div>
                    )}
                    {exercise.difficulty ? (
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-bold ${DIFFICULTY_CLASSES[exercise.difficulty] || 'bg-surface-strong text-text-secondary'}`}
                      >
                        {exercise.difficulty}
                      </span>
                    ) : null}
                  </div>
                  <h3 className="text-lg font-bold text-text-primary leading-snug mb-2">{exercise.title}</h3>
                  <div className="flex items-center gap-2 text-sm text-text-secondary mb-4">
                    <GraduationCap className="w-4 h-4 shrink-0" />
                    {[cycle?.name, level?.name || exercise.level].filter(Boolean).join(' • ') || 'Niveau non défini'}
                  </div>
                  {filieres.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {filieres.map((filiere) => (
                        <span
                          key={filiere.id}
                          className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-2.5 py-1 text-xs font-bold text-text-secondary"
                        >
                          <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full ${getFiliereDotClass(filiere.id)}`} />
                          {filiere.shortName || filiere.name}
                        </span>
                      ))}
                    </div>
                  ) : null}

                  <div className="mt-auto pt-5 border-t border-border-light space-y-3">
                    {exercise.count ? (
                      <div className="text-xs font-bold text-text-tertiary">
                        {exercise.count} exercice{exercise.count > 1 ? 's' : ''}
                      </div>
                    ) : null}
                    <div className="flex items-center gap-2">
                      {exercise.fileUrl ? (
                        <DocumentLink
                          url={exercise.fileUrl}
                          title={exercise.title}
                          subtitle="Sujet"
                          onOpen={preview.open}
                          previewLabel={`${exercise.title} : aperçu du sujet`}
                          downloadLabel={`${exercise.title} : télécharger le sujet`}
                          className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-2.5 text-sm font-bold text-white hover:bg-primary-hover transition-all"
                        >
                          <FileText className="w-4 h-4" /> Sujet
                        </DocumentLink>
                      ) : null}
                      {exercise.correctionUrl ? (
                        <DocumentLink
                          url={exercise.correctionUrl}
                          title={exercise.title}
                          subtitle="Corrigé"
                          onOpen={preview.open}
                          previewLabel={`${exercise.title} : aperçu du corrigé`}
                          downloadLabel={`${exercise.title} : télécharger le corrigé`}
                          className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl border border-border px-4 py-2.5 text-sm font-bold text-text-primary hover:border-primary hover:text-primary transition-all"
                        >
                          <FileCheck2 className="w-4 h-4" /> Corrigé
                        </DocumentLink>
                      ) : null}
                      {!exercise.fileUrl && !exercise.correctionUrl ? (
                        <span className="text-xs text-text-tertiary">Aucun fichier publié</span>
                      ) : null}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </>
      ) : (
        <div className="py-20 text-center">
          <p className="text-text-secondary italic">Aucun devoir trouvé pour votre recherche.</p>
        </div>
      )}

      {preview.element}
    </div>
  );
};

export default ExercisesPage;
