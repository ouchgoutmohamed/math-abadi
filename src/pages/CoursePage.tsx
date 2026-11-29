import React, { useEffect, useMemo, useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  Play,
  Search,
  Tag,
  Youtube,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { SEO } from '../components/SEO';
import { LessonDocuments } from '../components/LessonDocuments';
import { courseService, cycleService, exerciseService, levelService, resourceService } from '../lib/firestore';
import { normalizeExternalImageUrl } from '../admin/lib/utils';
import { getAcademicFilieres, matchesFiliere } from '../data/academicConfig';
import { getPrimaryResourceLink, hasResourceLink, isLessonDocument, type Course, type Exercise, type Resource } from '../admin/types';

function getYouTubeVideoId(value?: string) {
  if (!value) {
    return '';
  }

  try {
    const url = new URL(value);
    const hostname = url.hostname.toLowerCase();

    if (hostname.includes('youtu.be')) {
      return url.pathname.replace(/^\/+/, '').split('/')[0] || '';
    }

    const searchId = url.searchParams.get('v');
    if (searchId) {
      return searchId;
    }

    const pathParts = url.pathname.split('/').filter(Boolean);
    const embedIndex = pathParts.findIndex((part) => part === 'embed' || part === 'shorts');
    if (embedIndex >= 0) {
      return pathParts[embedIndex + 1] || '';
    }
  } catch {
    return '';
  }

  return '';
}

const CoursePage = () => {
  const { cycleId, levelId, courseId } = useParams();
  const [searchParams] = useSearchParams();
  const [course, setCourse] = useState<Course | null>(null);
  const [resources, setResources] = useState<Resource[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const selectedFiliere = useMemo(() => {
    const value = searchParams.get('filiere') || '';
    const availableFilieres = getAcademicFilieres(levelId).filter((filiere) => filiere.isActive);
    return availableFilieres.some((filiere) => filiere.id === value) ? value : '';
  }, [levelId, searchParams]);
  const levelBackLink = `/curriculum/${cycleId}/${levelId}${selectedFiliere ? `?filiere=${selectedFiliere}` : ''}`;

  useEffect(() => {
    if (courseId) {
      void fetchCourse();
    }
  }, [courseId, cycleId, levelId, selectedFiliere]);

  const fetchCourse = async () => {
    setIsLoading(true);
    setError('');
    try {
      const [courseData, resourceData, exerciseData, cycleData, levelData] = await Promise.all([
        courseService.getCourse(courseId!),
        resourceService.getResources({ courseId: courseId!, includeDrafts: false }),
        exerciseService.getExercises({ courseId: courseId!, includeDrafts: false }),
        cycleService.getCycles(),
        levelService.getLevels(),
      ]);

      if (!courseData || courseData.status !== 'published') {
        setCourse(null);
        setResources([]);
        setExercises([]);
        return;
      }

      const activeCycles = cycleData.filter((cycle) => cycle.isActive);
      const activeLevels = levelData.filter((level) => level.isActive);
      const currentLevel = activeLevels.find((level) => level.id === courseData.levelId);
      const matchesSelectedFiliere = matchesFiliere(courseData, selectedFiliere);

      if (
        courseData.cycleId !== cycleId ||
        courseData.levelId !== levelId ||
        !matchesSelectedFiliere ||
        !currentLevel ||
        currentLevel.id !== courseData.levelId ||
        currentLevel.cycleId !== courseData.cycleId ||
        !activeCycles.some((cycle) => cycle.id === courseData.cycleId)
      ) {
        setCourse(null);
        setResources([]);
        setExercises([]);
        setError('Ce cours n’est pas disponible publiquement.');
        return;
      }

      setCourse(courseData);
      setResources(
        (resourceData || []).filter(
          (resource) => resource.status === 'published' && hasResourceLink(resource)
        )
      );
      setExercises(
        (exerciseData || []).filter(
          (exercise) => exercise.status === 'published' && Boolean(exercise.fileUrl || exercise.correctionUrl)
        )
      );
    } catch (error) {
      console.error('Error fetching course:', error);
      setError('Impossible de charger ce cours pour le moment.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-text-primary animate-spin" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="container mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-20 h-20 bg-surface-strong rounded-full flex items-center justify-center mx-auto">
          {error ? <FileText className="w-8 h-8 text-error" /> : <Search className="w-8 h-8 text-text-faint" />}
        </div>
        <p className="text-text-secondary font-medium">{error || 'Cours non trouvé.'}</p>
        <Link to={levelBackLink} className="text-text-primary font-bold underline">
          Retour aux cours
        </Link>
      </div>
    );
  }

  const coverPreviewUrl = normalizeExternalImageUrl(course.coverImageUrl || '');
  const youtubeVideoId = getYouTubeVideoId(course.youtubeUrl);
  const youtubeThumbnailUrl = youtubeVideoId ? `https://i.ytimg.com/vi/${youtubeVideoId}/hqdefault.jpg` : '';
  const mediaPreviewUrl = coverPreviewUrl || youtubeThumbnailUrl;
  const lessonDocuments = resources.filter(isLessonDocument);
  const otherResources = resources.filter((resource) => !isLessonDocument(resource));

  return (
    <div className="container mx-auto px-4 py-12 space-y-12">
      <SEO
        title={`${course.title} | MathMaroc`}
        description={course.description}
      />

      <Link to={levelBackLink} className="inline-flex items-center gap-2 text-sm font-bold text-text-tertiary hover:text-primary transition-colors group">
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Retour aux cours
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-12">
          <div className="space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold text-text-primary leading-tight">{course.title}</h1>
            <div className="flex flex-wrap gap-4">
              {course.tags?.map((tag: string) => (
                <span key={tag} className="flex items-center gap-1.5 px-3 py-1 bg-surface-strong text-text-secondary rounded-full text-xs font-bold">
                  <Tag className="w-3 h-3" /> {tag}
                </span>
              ))}
            </div>
          </div>

          <LessonDocuments resources={lessonDocuments} />

          {course.youtubeUrl ? (
            <a
              href={course.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block aspect-video bg-primary rounded-[40px] relative overflow-hidden group shadow-2xl"
            >
              {mediaPreviewUrl ? (
                <img
                  src={mediaPreviewUrl}
                  alt={`Couverture du cours ${course.title}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                  onError={(event) => {
                    const element = event.currentTarget;

                    if (coverPreviewUrl && youtubeThumbnailUrl && !element.dataset.fallbackApplied) {
                      element.dataset.fallbackApplied = 'true';
                      element.src = youtubeThumbnailUrl;
                      return;
                    }

                    element.style.display = 'none';
                  }}
                />
              ) : null}
              <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/20 to-transparent" />
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white gap-4">
                <div className="w-20 h-20 bg-surface/10 backdrop-blur-md rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Play className="w-8 h-8 fill-white" />
                </div>
                <span className="font-bold text-lg">Regarder l'explication vidéo</span>
              </div>
            </a>
          ) : mediaPreviewUrl ? (
            <div className="aspect-video bg-surface rounded-[40px] relative overflow-hidden border border-border shadow-2xl">
              <img
                src={mediaPreviewUrl}
                alt={`Image de couverture du cours ${course.title}`}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute left-6 bottom-6 px-4 py-2 rounded-full bg-primary/85 text-white text-xs font-bold uppercase tracking-widest">
                Image de couverture
              </div>
            </div>
          ) : null}

          {(otherResources.length > 0 || exercises.length > 0) && (
            <div className="bg-surface rounded-[40px] border border-border shadow-sm overflow-hidden">
              <div className="p-8 border-b border-border-light">
                <h2 className="text-2xl font-bold text-text-primary">{lessonDocuments.length > 0 ? 'Autres ressources et devoirs' : 'Ressources et devoirs liés'}</h2>
              </div>
              <div className="divide-y divide-border-light">
                {otherResources.map((resource) => (
                  <a
                    key={resource.id}
                    href={getPrimaryResourceLink(resource)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-6 flex items-center justify-between hover:bg-surface-muted transition-all group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-surface-strong rounded-xl flex items-center justify-center text-text-tertiary group-hover:bg-primary group-hover:text-white transition-all">
                        <FileText className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="font-bold text-text-primary">{resource.title}</div>
                        <div className="text-xs text-text-tertiary mt-1 uppercase">
                          Ressource • {resource.type || 'PDF'} {resource.size ? `• ${resource.size}` : ''}
                        </div>
                      </div>
                    </div>
                    <Download className="w-5 h-5 text-text-secondary" />
                  </a>
                ))}

                {exercises.map((exercise) => (
                  <div key={exercise.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-surface-muted transition-all group">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-surface-strong rounded-xl flex items-center justify-center text-text-tertiary group-hover:bg-primary group-hover:text-white transition-all">
                        <FileText className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="font-bold text-text-primary">{exercise.title}</div>
                        <div className="text-xs text-text-tertiary mt-1">
                          Devoir • {exercise.difficulty} • {exercise.count || 0} exercice(s)
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 md:justify-end">
                      {exercise.fileUrl ? (
                        <a
                          href={exercise.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2 bg-primary text-white rounded-xl text-xs font-bold inline-flex items-center gap-2 hover:bg-primary-hover transition-all"
                        >
                          <Download className="w-4 h-4" />
                          Sujet
                        </a>
                      ) : null}
                      {exercise.correctionUrl ? (
                        <a
                          href={exercise.correctionUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2 bg-surface border border-border text-text-primary rounded-xl text-xs font-bold inline-flex items-center gap-2 hover:bg-surface-strong transition-all"
                        >
                          <ExternalLink className="w-4 h-4" />
                          Corrigé
                        </a>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-surface p-8 md:p-12 rounded-[48px] border border-border shadow-sm prose max-w-none">
            <h2 className="text-2xl font-bold mb-8">Contenu du cours</h2>
            <div className="markdown-body">
              <ReactMarkdown
                remarkPlugins={[remarkMath]}
                rehypePlugins={[rehypeKatex]}
              >
                {course.content}
              </ReactMarkdown>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-surface p-8 rounded-[40px] border border-border shadow-sm space-y-8 sticky top-32">
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-text-primary">Résumé du cours</h3>
              <p className="text-sm text-text-secondary leading-relaxed">
                {course.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-surface-muted rounded-2xl">
                <div className="text-[10px] font-bold text-text-tertiary uppercase tracking-widest mb-1">Difficulté</div>
                <div className="text-sm font-bold text-text-primary flex items-center gap-2">
                  <BarChart className="w-4 h-4 text-text-tertiary" /> {course.difficulty}
                </div>
              </div>
              <div className="p-4 bg-surface-muted rounded-2xl">
                <div className="text-[10px] font-bold text-text-tertiary uppercase tracking-widest mb-1">Durée</div>
                <div className="text-sm font-bold text-text-primary flex items-center gap-2">
                  <Clock className="w-4 h-4 text-text-tertiary" /> {course.duration}
                </div>
              </div>
            </div>

            {course.objectives?.length > 0 && (
              <div className="space-y-4">
                <h4 className="font-bold text-text-primary">Objectifs pédagogiques</h4>
                <ul className="space-y-3">
                  {course.objectives.map((obj: string, i: number) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-text-secondary leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                      {obj}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pt-8 border-t border-border-light space-y-3">
              {course.pdfUrl && (
                <a
                  href={course.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-4 bg-primary text-white rounded-2xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-primary-hover transition-all shadow-xl shadow-primary/10"
                >
                  <Download className="w-4 h-4" /> Télécharger le PDF
                </a>
              )}
              {course.youtubeUrl && (
                <a
                  href={course.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-4 bg-surface border border-border text-text-primary rounded-2xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-surface-muted transition-all"
                >
                  <Youtube className="w-4 h-4 text-accent" /> Voir sur YouTube
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoursePage;
