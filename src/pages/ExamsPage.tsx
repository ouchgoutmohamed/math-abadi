import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Download, FileText, GraduationCap, Loader2, Search, AlertCircle, Filter } from 'lucide-react';
import { SEO } from '../components/SEO';
import { cycleService, examService, filiereService, levelService } from '../lib/firestore';
import { getFiliereIds } from '../data/academicConfig';
import type { Cycle, Exam, Filiere, Level } from '../admin/types';

const ExamsPage = () => {
  const [exams, setExams] = useState<Exam[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFiliereId, setSelectedFiliereId] = useState('');
  const [error, setError] = useState('');
  const [cycles, setCycles] = useState<Cycle[]>([]);
  const [levels, setLevels] = useState<Level[]>([]);
  const [filieres, setFilieres] = useState<Filiere[]>([]);

  useEffect(() => {
    void fetchExams();
  }, []);

  const fetchExams = async () => {
    setIsLoading(true);
    setError('');

    try {
      const [examData, cycleData, levelData, filiereData] = await Promise.all([
        examService.getExams(),
        cycleService.getCycles(),
        levelService.getLevels(),
        filiereService.getFilieres(),
      ]);

      setExams(examData || []);
      setCycles((cycleData || []).filter((cycle) => cycle.isActive));
      setLevels((levelData || []).filter((level) => level.isActive));
      setFilieres((filiereData || []).filter((filiere) => filiere.isActive));
    } catch (err) {
      console.error(err);
      setError('Impossible de charger les examens publiés.');
    } finally {
      setIsLoading(false);
    }
  };

  const cycleMap = new Map(cycles.map((cycle) => [cycle.id, cycle.name]));
  const levelMap = new Map(levels.map((level) => [level.id, level]));
  const filiereMap = new Map(filieres.map((filiere) => [filiere.id, filiere.name]));

  const filiereOptions = filieres
    .filter((filiere) => exams.some((exam) => getFiliereIds(exam).includes(filiere.id)))
    .sort((left, right) => (left.order || 0) - (right.order || 0));

  const filteredExams = exams.filter((exam) => {
    const level = levelMap.get(exam.levelId);
    const cycleLabel = cycleMap.get(exam.cycleId) || (level ? cycleMap.get(level.cycleId) : '') || '';
    const levelLabel = level?.name || exam.levelId || '';
    const examFiliereIds = getFiliereIds(exam);
    const filiereLabel = getFiliereIds(exam)
      .map((filiereId) => filiereMap.get(filiereId) || '')
      .filter(Boolean)
      .join(', ');
    const matchesFiliere = !selectedFiliereId || examFiliereIds.includes(selectedFiliereId);
    const matchesSearch = [exam.title, exam.description, exam.subject, String(exam.year), cycleLabel, levelLabel, filiereLabel]
      .join(' ')
      .toLowerCase()
      .includes(searchQuery.toLowerCase());

    return matchesSearch && matchesFiliere;
  });

  return (
    <div className="container mx-auto px-4 py-12 space-y-12">
      <SEO
        title="Examens de Mathématiques | MathMaroc"
        description="Sujets et corrections d'examens de mathématiques publiés sur MathMaroc."
      />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold text-text-primary">Examens publiés</h1>
          <p className="text-text-secondary mt-4 max-w-xl leading-relaxed">
            Retrouvez les sujets et corrections publiés pour préparer vos évaluations et examens.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
            <input
              type="text"
              placeholder="Rechercher un examen..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="pl-10 pr-4 py-3 bg-surface border border-border rounded-2xl text-sm focus:ring-2 focus:ring-primary transition-all w-full sm:w-64 outline-none shadow-sm"
            />
          </div>
          <div className="relative">
            <Filter className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none" />
            <select
              aria-label="Filtrer par filière"
              value={selectedFiliereId}
              onChange={(event) => setSelectedFiliereId(event.target.value)}
              className="pl-10 pr-8 py-3 bg-surface border border-border rounded-2xl text-sm focus:ring-2 focus:ring-primary transition-all w-full sm:w-64 outline-none shadow-sm"
            >
              <option value="">Toutes les filières</option>
              {filiereOptions.map((filiere) => (
                <option key={filiere.id} value={filiere.id}>
                  {filiere.name}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedFiliereId('');
            }}
            className="px-6 py-3 bg-surface border border-border rounded-2xl text-sm font-bold hover:bg-surface-muted transition-all shadow-sm"
          >
            Réinitialiser
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="py-20 flex justify-center">
          <Loader2 className="w-10 h-10 text-text-primary animate-spin" />
        </div>
      ) : error ? (
        <div className="py-20 text-center space-y-4">
          <div className="w-20 h-20 bg-error-soft rounded-full flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8 text-error" />
          </div>
          <p className="text-text-secondary">{error}</p>
          <button onClick={() => void fetchExams()} className="text-text-primary font-bold underline">
            Réessayer
          </button>
        </div>
      ) : filteredExams.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredExams.map((exam, index) => (
            <motion.div
              key={exam.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-surface p-6 rounded-[32px] border border-border hover:border-primary transition-all group"
            >
              <div className="flex items-start justify-between mb-6">
                <div className="w-12 h-12 bg-surface-muted rounded-2xl flex items-center justify-center text-text-tertiary group-hover:bg-primary group-hover:text-white transition-all">
                  <FileText className="w-6 h-6" />
                </div>
                <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-surface-strong text-text-secondary">
                  {exam.session}
                </span>
              </div>
              <h3 className="text-xl font-bold text-text-primary mb-2">{exam.title}</h3>
              <div className="flex items-center gap-2 text-xs font-bold text-text-tertiary mb-2">
                <GraduationCap className="w-3.5 h-3.5" /> {exam.subject}
              </div>
              <div className="text-sm text-text-secondary mb-6">{exam.year}</div>

              <div className="flex items-center justify-between pt-6 border-t border-border-light">
                <span className="text-xs font-bold text-text-tertiary">
                  {(() => {
                    const level = levelMap.get(exam.levelId);
                    const cycleLabel = cycleMap.get(exam.cycleId) || (level ? cycleMap.get(level.cycleId) : '') || '';
                    const levelLabel = level?.name || exam.levelId || '';
                    const filiereLabel = getFiliereIds(exam)
                      .map((filiereId) => filiereMap.get(filiereId) || '')
                      .filter(Boolean)
                      .join(', ');
                    return [cycleLabel, levelLabel, filiereLabel].filter(Boolean).join(' • ') || 'Niveau';
                  })()}
                </span>
                {exam.fileUrl || exam.correctionUrl ? (
                  <div className="flex items-center gap-3">
                    {exam.fileUrl ? (
                      <a
                        href={exam.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm font-bold text-text-primary"
                      >
                        Sujet <Download className="w-4 h-4" />
                      </a>
                    ) : null}
                    {exam.correctionUrl ? (
                      <a
                        href={exam.correctionUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm font-bold text-text-secondary hover:text-primary"
                      >
                        Corrigé <Download className="w-4 h-4" />
                      </a>
                    ) : null}
                  </div>
                ) : (
                  <span className="text-xs text-text-tertiary">Aucun PDF</span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="py-20 text-center">
          <p className="text-text-secondary italic">Aucun examen trouvé pour votre recherche.</p>
        </div>
      )}
    </div>
  );
};

export default ExamsPage;
