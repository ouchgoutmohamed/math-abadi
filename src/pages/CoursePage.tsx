import React, { useEffect, useMemo, useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  Eye,
  FileCheck2,
  FileText,
  Play,
  Search,
  Tag,
} from 'lucide-react';
import { DocumentLink, useDocumentPreview } from '../components/DocumentLink';
import { DocumentThumbnail } from '../components/DocumentThumbnail';
import { getDrivePreviewUrl } from '../lib/driveFiles';
import { SEO } from '../components/SEO';
import { Skeleton } from '../components/Skeleton';
import { cachedRead } from '../lib/publicCache';
import { LessonDocuments } from '../components/LessonDocuments';
import { PracticeSection, type LessonQuiz } from '../components/PracticeSection';
import { courseService, cycleService, exerciseService, levelService, resourceService } from '../lib/firestore';
import { normalizeExternalImageUrl } from '../admin/lib/utils';
import { getAcademicFilieres, matchesFiliere } from '../data/academicConfig';
import { getPrimaryResourceLink, hasResourceLink, isLessonDocument, type Course, type Exercise, type Resource } from '../admin/types';
import { getLessonDocuments } from '../lib/lessonDocuments';
import { parseQuizJson } from '../lib/quiz';
import { trackDocumentDownload, trackDocumentPreview, trackLessonVisit } from '../lib/stats';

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

/** Jeux QCM publiés de la leçon dont le JSON est valide. */
function getLessonQuizzes(resources: Resource[]): LessonQuiz[] {
  return resources.flatMap((resource) => {
    if (resource.status !== 'published' || resource.type !== 'quiz') {
      return [];
    }
    const parsed = parseQuizJson(resource.quizJson);
    return parsed.ok ? [{ resource, quiz: parsed.quiz }] : [];
  });
}

const CoursePage = () => {
  const { cycleId, levelId, courseId } = useParams();
  const [searchParams] = useSearchParams();
  const [course, setCourse] = useState<Course | null>(null);
  const [resources, setResources] = useState<Resource[]>([]);
  const [quizzes, setQuizzes] = useState<LessonQuiz[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const preview = useDocumentPreview('lecon');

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
        cachedRead(`course:${courseId}`, () => courseService.getCourse(courseId!)),
        cachedRead(`resources:course:${courseId}`, () =>
          resourceService.getResources({ courseId: courseId!, includeDrafts: false })
        ),
        cachedRead(`exercises:course:${courseId}`, () =>
          exerciseService.getExercises({ courseId: courseId!, includeDrafts: false })
        ),
        cycleService.getCycles(),
        levelService.getLevels(),
      ]);

      if (!courseData || courseData.status !== 'published') {
        setCourse(null);
        setResources([]);
        setQuizzes([]);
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
        setQuizzes([]);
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
      setQuizzes(getLessonQuizzes(resourceData || []));
      setExercises(
        (exerciseData || []).filter(
          (exercise) => exercise.status === 'published' && Boolean(exercise.fileUrl || exercise.correctionUrl)
        )
      );
      trackLessonVisit(courseData);
    } catch (error) {
      console.error('Error fetching course:', error);
      setError('Impossible de charger ce cours pour le moment.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 space-y-10" aria-busy="true" aria-label="Chargement de la leçon">
        <Skeleton className="h-4 w-32" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-x-12 gap-y-10">
          <div className="lg:col-span-2 space-y-8">
            <Skeleton className="h-12 w-3/4 rounded-2xl" />
            <Skeleton className="h-72 rounded-[40px]" />
          </div>
          <Skeleton className="h-56 rounded-[40px]" />
        </div>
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
  const lessonDocuments = getLessonDocuments(course, resources);
  const otherResources = resources.filter((resource) => !isLessonDocument(resource));
  const keywords = (course.keywords || []).map((keyword) => keyword.trim()).filter(Boolean);
  const filiereQuery = selectedFiliere ? `?filiere=${selectedFiliere}` : '';
  const getQuizLink = (quizId: string) =>
    `/curriculum/${course.cycleId}/${course.levelId}/course/${course.id}/jeu/${quizId}${filiereQuery}`;
  const hasMedia = Boolean(course.youtubeUrl || mediaPreviewUrl);
  const hasOtherContent = otherResources.length > 0 || exercises.length > 0;

  return (
    <div className="container mx-auto px-4 py-12 space-y-10">
      <SEO
        title={course.title}
        description={course.description}
        keywords={keywords}
      />

      <Link to={levelBackLink} className="inline-flex items-center gap-2 text-sm font-bold text-text-tertiary hover:text-primary transition-colors group">
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Retour aux cours
      </Link>

      {/*
        Ordre sur téléphone : titre, Documents de la leçon, S'entraîner, puis le reste.
        Sur grand écran, « S'entraîner » occupe la colonne de droite (lignes 1 à 3) ;
        la dernière ligne (1fr) absorbe la hauteur de cette colonne.
      */}
      <div className="grid grid-cols-1 lg:grid-cols-3 lg:grid-rows-[auto_auto_1fr] gap-x-12 gap-y-10">
        <header className="lg:col-span-2 space-y-5 min-w-0">
          <h1 className="text-4xl md:text-5xl font-bold text-text-primary leading-tight">{course.title}</h1>
          {keywords.length > 0 ? (
            <ul aria-label="Mots-clés de la leçon" className="flex flex-wrap gap-3">
              {keywords.map((keyword) => (
                <li key={keyword} className="flex items-center gap-1.5 px-3 py-1 bg-surface-strong text-text-secondary rounded-full text-xs font-bold">
                  <Tag className="w-3 h-3" /> {keyword}
                </li>
              ))}
            </ul>
          ) : null}
        </header>

        <div className="lg:col-span-2 min-w-0">
          <LessonDocuments
            resources={lessonDocuments}
            onDownload={(resource, format, url) => trackDocumentDownload(course, resource, format, url)}
            onPreview={(resource, format, url) => trackDocumentPreview(course, resource, format, url)}
          />
        </div>

        <aside className="lg:col-start-3 lg:row-start-1 lg:row-span-3 min-w-0">
          <div className="lg:sticky lg:top-28">
            <PracticeSection quizzes={quizzes} getQuizLink={getQuizLink} />
          </div>
        </aside>

        {hasMedia || hasOtherContent ? (
          <div className="lg:col-span-2 space-y-10 min-w-0">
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

            {hasOtherContent ? (
              <div className="bg-surface rounded-[40px] border border-border shadow-sm overflow-hidden">
                <div className="p-8 border-b border-border-light">
                  <h2 className="text-2xl font-bold text-text-primary">Autres ressources et devoirs</h2>
                </div>
                <div className="divide-y divide-border-light">
                  {otherResources.map((resource) => {
                    const link = getPrimaryResourceLink(resource);
                    const canPreview = Boolean(getDrivePreviewUrl(link));
                    return (
                      <DocumentLink
                        key={resource.id}
                        url={link}
                        title={resource.title}
                        onOpen={preview.open}
                        previewLabel={`${resource.title} : aperçu`}
                        downloadLabel={`${resource.title} : télécharger`}
                        className="w-full text-left p-6 flex items-center justify-between gap-4 hover:bg-surface-muted transition-all group"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <DocumentThumbnail url={link} />
                          <div className="min-w-0">
                            <div className="font-bold text-text-primary">{resource.title}</div>
                            <div className="text-xs text-text-tertiary mt-1 uppercase">
                              Ressource • {resource.type || 'PDF'} {resource.size ? `• ${resource.size}` : ''}
                            </div>
                          </div>
                        </div>
                        {canPreview ? (
                          <Eye className="w-5 h-5 shrink-0 text-text-secondary" />
                        ) : (
                          <Download className="w-5 h-5 shrink-0 text-text-secondary" />
                        )}
                      </DocumentLink>
                    );
                  })}

                  {exercises.map((exercise) => (
                    <div key={exercise.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-surface-muted transition-all group">
                      <div className="flex items-center gap-4">
                        <DocumentThumbnail
                          url={exercise.fileUrl}
                          onOpen={
                            getDrivePreviewUrl(exercise.fileUrl)
                              ? () =>
                                  preview.open({
                                    title: exercise.title,
                                    subtitle: 'Sujet',
                                    previewUrl: getDrivePreviewUrl(exercise.fileUrl) as string,
                                    downloadUrl: exercise.fileUrl as string,
                                  })
                              : undefined
                          }
                        />
                        <div>
                          <div className="font-bold text-text-primary">{exercise.title}</div>
                          <div className="text-xs text-text-tertiary mt-1">
                            Devoir • {exercise.difficulty} • {exercise.count || 0} exercice(s)
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 md:justify-end">
                        {exercise.fileUrl ? (
                          <DocumentLink
                            url={exercise.fileUrl}
                            title={exercise.title}
                            subtitle="Sujet"
                            onOpen={preview.open}
                            previewLabel={`${exercise.title} : aperçu du sujet`}
                            downloadLabel={`${exercise.title} : télécharger le sujet`}
                            className="px-4 py-2 bg-primary text-white rounded-xl text-xs font-bold inline-flex items-center gap-2 hover:bg-primary-hover transition-all"
                          >
                            <FileText className="w-4 h-4" />
                            Sujet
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
                            className="px-4 py-2 bg-surface border border-border text-text-primary rounded-xl text-xs font-bold inline-flex items-center gap-2 hover:bg-surface-strong transition-all"
                          >
                            <FileCheck2 className="w-4 h-4" />
                            Corrigé
                          </DocumentLink>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      {preview.element}
    </div>
  );
};

export default CoursePage;
