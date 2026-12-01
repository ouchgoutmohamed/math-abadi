import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  BookOpen, 
  ChevronRight, 
  FileText, 
  CheckCircle2, 
  ArrowLeft,
  GraduationCap,
  Clock,
  BarChart,
  Loader2,
  Search,
  AlertCircle,
  Download,
  Eye
} from 'lucide-react';
import { SEO } from '../components/SEO';
import { DocumentLink, useDocumentPreview } from '../components/DocumentLink';
import { getDrivePreviewUrl } from '../lib/driveFiles';
import { curriculumService, courseService, cycleService, levelService, resourceService } from '../lib/firestore';
import { getPrimaryResourceLink, hasResourceLink, type Chapter, type Course, type Cycle, type Level, type Resource } from '../admin/types';

const ChapterPage = () => {
  const { cycleId, levelId, chapterId } = useParams();
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [cycles, setCycles] = useState<Cycle[]>([]);
  const [levels, setLevels] = useState<Level[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const preview = useDocumentPreview('chapitre');

  useEffect(() => {
    if (chapterId) {
      void fetchChapterData();
    }
  }, [chapterId]);

  const fetchChapterData = async () => {
    setIsLoading(true);
    setError('');
    try {
      const [cycleData, levelData, chapterData, courseData, resourceData] = await Promise.all([
        cycleService.getCycles(),
        levelService.getLevels(),
        curriculumService.getChapter(chapterId!),
        courseService.getCourses({ chapterId: chapterId!, includeDrafts: false }),
        resourceService.getResources({ includeDrafts: false }),
      ]);

      const activeCycles = cycleData.filter((cycle) => cycle.isActive);
      const activeLevels = levelData.filter((level) => level.isActive);

      setCycles(activeCycles);
      setLevels(activeLevels);

      if (!chapterData || chapterData.isActive === false) {
        setChapter(null);
        setCourses([]);
        setResources([]);
        return;
      }

      const currentLevel = activeLevels.find((level) => level.id === chapterData.levelId);
      if (
        !currentLevel ||
        currentLevel.id !== levelId ||
        currentLevel.cycleId !== cycleId ||
        !activeCycles.some((cycle) => cycle.id === chapterData.cycleId)
      ) {
        setChapter(null);
        setCourses([]);
        setResources([]);
        setError('Ce chapitre n’est pas disponible publiquement.');
        return;
      }

      const publishedCourses = (courseData || []).filter((course) => course.status === 'published');
      const courseIds = new Set(publishedCourses.map((course) => course.id));

      setChapter(chapterData);
      setCourses(publishedCourses);
      setResources(
        (resourceData || []).filter(
          (resource) =>
            resource.status === 'published' &&
            hasResourceLink(resource) &&
            (resource.chapterId === chapterId || (resource.courseId ? courseIds.has(resource.courseId) : false))
        )
      );
    } catch (error) {
      console.error('Error fetching chapter data:', error);
      setError('Impossible de charger ce chapitre pour le moment.');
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

  if (!chapter) {
    return (
      <div className="container mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-20 h-20 bg-surface-strong rounded-full flex items-center justify-center mx-auto">
          {error ? <AlertCircle className="w-8 h-8 text-error" /> : <Search className="w-8 h-8 text-text-faint" />}
        </div>
        <p className="text-text-secondary font-medium">{error || 'Chapitre non trouvé.'}</p>
        <Link to={`/curriculum/${cycleId}/${levelId}`} className="text-text-primary font-bold underline">
          Retour à la liste
        </Link>
      </div>
    );
  }

  const cycleName = cycles.find((item) => item.id === cycleId)?.name || cycleId || '';
  const levelName = levels.find((item) => item.id === levelId)?.name || levelId || '';

  return (
    <div className="container mx-auto px-4 py-12 space-y-12">
      <SEO 
        title={`${chapter.title} - ${levelName}`}
        description={chapter.description}
      />
      {/* Back Link */}
      <Link to={`/curriculum/${cycleId}/${levelId}`} className="inline-flex items-center gap-2 text-sm font-bold text-text-tertiary hover:text-primary transition-colors group">
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Retour à la liste des chapitres
      </Link>

      {/* Hero Header */}
      <div className="bg-primary rounded-[48px] p-8 md:p-16 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-secondary/25 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl opacity-80" />
        
        <div className="relative z-10 max-w-3xl">
          <div className="flex items-center gap-3 text-primary-soft font-bold uppercase tracking-widest text-xs mb-6">
            <GraduationCap className="w-4 h-4" />
            <span>{cycleName}</span>
            <ChevronRight className="w-3 h-3" />
            <span>{levelName}</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-8 leading-tight">{chapter.title}</h1>
          <p className="text-xl text-primary-soft leading-relaxed mb-10">
            {chapter.description}
          </p>
          
          <div className="flex flex-wrap gap-6">
            <div className="flex items-center gap-2 text-sm font-bold">
              <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center text-primary-soft">
                <BookOpen className="w-4 h-4" />
              </div>
              {courses.length} Cours
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Main Content: Courses List */}
        <div className="lg:col-span-2 space-y-8">
          <h2 className="text-2xl font-bold text-text-primary">Cours du chapitre</h2>
          {courses.length > 0 ? (
            <div className="space-y-4">
              {courses.map((course, i) => (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-surface p-6 rounded-3xl border border-border hover:border-primary transition-all group"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-surface-muted rounded-2xl flex items-center justify-center text-text-tertiary group-hover:bg-primary group-hover:text-white transition-all shrink-0">
                        <BookOpen className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-text-primary group-hover:text-primary transition-colors">{course.title}</h3>
                        <p className="text-sm text-text-secondary mt-1 line-clamp-1">{course.description}</p>
                        <div className="flex flex-wrap gap-4 mt-4">
                          <span className="flex items-center gap-1.5 text-xs font-bold text-text-tertiary">
                            <Clock className="w-3.5 h-3.5" /> {course.duration}
                          </span>
                          <span className="flex items-center gap-1.5 text-xs font-bold text-text-tertiary">
                            <BarChart className="w-3.5 h-3.5" /> {course.difficulty}
                          </span>
                        </div>
                      </div>
                    </div>
                    <Link 
                      to={`/curriculum/${cycleId}/${levelId}/${chapterId}/${course.id}`}
                      className="px-6 py-3 bg-primary text-white rounded-2xl font-bold text-sm hover:bg-primary-hover transition-all text-center"
                    >
                      Accéder au cours
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center bg-surface-muted rounded-3xl border border-dashed border-border">
              <p className="text-text-secondary">Aucun cours publié pour ce chapitre pour le moment.</p>
            </div>
          )}
        </div>

        {/* Sidebar: Resources & Info */}
        <div className="space-y-8">
          {courses.length > 0 && courses[0].objectives?.length > 0 && (
            <div className="bg-surface p-8 rounded-[32px] border border-border shadow-sm space-y-8">
              <h3 className="text-xl font-bold text-text-primary">Objectifs du chapitre</h3>
              <ul className="space-y-4">
                {courses[0].objectives.map((obj: string, i: number) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-text-secondary leading-relaxed">
                    <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
                    {obj}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="bg-surface-strong p-8 rounded-[32px] space-y-6">
            <h3 className="text-xl font-bold text-text-primary">Ressources liées</h3>
            {resources.length > 0 ? (
              <div className="space-y-3">
                {resources.slice(0, 5).map((resource) => {
                  const link = getPrimaryResourceLink(resource);
                  return (
                    <DocumentLink
                      key={resource.id}
                      url={link}
                      title={resource.title}
                      onOpen={preview.open}
                      className="w-full text-left flex items-center justify-between gap-3 p-3 bg-surface rounded-2xl hover:bg-surface-muted transition-all"
                    >
                      <div>
                        <div className="text-sm font-bold text-text-primary">{resource.title}</div>
                        <div className="text-xs text-text-secondary uppercase">{resource.type}</div>
                      </div>
                      {getDrivePreviewUrl(link) ? (
                        <Eye className="w-4 h-4 text-text-tertiary" />
                      ) : (
                        <Download className="w-4 h-4 text-text-tertiary" />
                      )}
                    </DocumentLink>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-text-secondary italic">Aucune ressource publiée pour ce chapitre.</p>
            )}
          </div>
        </div>
      </div>

      {preview.element}
    </div>
  );
};

export default ChapterPage;
