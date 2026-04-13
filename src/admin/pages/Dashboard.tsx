import React from 'react';
import {
  BookCopy,
  BookOpen,
  ChevronRight,
  FileEdit,
  Layers,
  Loader2,
  Plus,
  Presentation,
  TrendingUp,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  courseService,
  curriculumService,
  examService,
  exerciseService,
  resourceService,
} from '../../lib/firestore';
import { useAuth } from '../context/AuthContext';
import { AdminErrorState } from '../components/AdminStates';
import { formatDate, getStatusClasses, getStatusLabel } from '../lib/utils';
import type { Course } from '../types';

const quickLinks = [
  { label: 'Nouveau cours', to: '/admin/courses/new' },
  { label: 'Nouveau chapitre', to: '/admin/chapters/new' },
  { label: 'Nouvelle ressource', to: '/admin/resources/new' },
  { label: 'Nouvel examen', to: '/admin/exams/new' },
];

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = React.useState([
    { label: 'Cours', value: '0', icon: BookOpen, color: 'bg-blue-500' },
    { label: 'Chapitres', value: '0', icon: Presentation, color: 'bg-purple-500' },
    { label: 'Exercices', value: '0', icon: FileEdit, color: 'bg-orange-500' },
    { label: 'Examens', value: '0', icon: BookCopy, color: 'bg-emerald-500' },
    { label: 'Ressources', value: '0', icon: Layers, color: 'bg-rose-500' },
    { label: 'Publiés', value: '0', icon: TrendingUp, color: 'bg-zinc-900' },
  ]);
  const [recentCourses, setRecentCourses] = React.useState<Course[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  const fetchDashboardData = React.useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const [courses, chapters, exercises, exams, resources] = await Promise.all([
        courseService.getCourses({ includeDrafts: true }),
        curriculumService.getChapters(),
        exerciseService.getExercises({ includeDrafts: true }),
        examService.getExams({ includeDrafts: true }),
        resourceService.getResources({ includeDrafts: true }),
      ]);

      const publishedCount =
        courses.filter((item) => item.status === 'published').length +
        exercises.filter((item) => item.status === 'published').length +
        exams.filter((item) => item.status === 'published').length +
        resources.filter((item) => item.status === 'published').length;

      setStats([
        { label: 'Cours', value: String(courses.length), icon: BookOpen, color: 'bg-blue-500' },
        { label: 'Chapitres', value: String(chapters.length), icon: Presentation, color: 'bg-purple-500' },
        { label: 'Exercices', value: String(exercises.length), icon: FileEdit, color: 'bg-orange-500' },
        { label: 'Examens', value: String(exams.length), icon: BookCopy, color: 'bg-emerald-500' },
        { label: 'Ressources', value: String(resources.length), icon: Layers, color: 'bg-rose-500' },
        { label: 'Publiés', value: String(publishedCount), icon: TrendingUp, color: 'bg-zinc-900' },
      ]);

      setRecentCourses(
        [...courses]
          .sort((left, right) => {
            const toMillis = (value: unknown) => {
              if (!value) {
                return 0;
              }
              if (typeof value === 'string') {
                return new Date(value).getTime() || 0;
              }
              if (value instanceof Date) {
                return value.getTime();
              }
              if (typeof value === 'object' && value && 'toMillis' in value && typeof value.toMillis === 'function') {
                return value.toMillis();
              }
              return 0;
            };
            const leftValue = toMillis(left.updatedAt || left.createdAt);
            const rightValue = toMillis(right.updatedAt || right.createdAt);
            return rightValue - leftValue;
          })
          .slice(0, 5)
      );
    } catch (err) {
      console.error(err);
      setError('Impossible de charger le tableau de bord.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void fetchDashboardData();
  }, [fetchDashboardData]);

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900">Tableau de bord</h1>
          <p className="text-zinc-500 mt-1">
            Bienvenue dans votre espace d'administration, {user?.displayName || user?.email || 'Admin'}.
          </p>
        </div>
        <Link
          to="/admin/courses/new"
          className="px-4 py-2 bg-zinc-900 text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-zinc-800 transition-all"
        >
          <Plus className="w-4 h-4" /> Nouveau cours
        </Link>
      </div>

      {error ? <AdminErrorState message={error} onRetry={() => void fetchDashboardData()} /> : null}

      {isLoading ? (
        <div className="py-24 flex justify-center">
          <Loader2 className="w-8 h-8 text-zinc-900 animate-spin" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-xl ${stat.color} bg-opacity-10`}>
                    <stat.icon className={`w-6 h-6 ${stat.color.replace('bg-', 'text-')}`} />
                  </div>
                </div>
                <div className="text-3xl font-bold text-zinc-900">{stat.value}</div>
                <div className="text-sm text-zinc-500 font-medium">{stat.label}</div>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            <div className="xl:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-zinc-900">Derniers cours modifiés</h2>
                <Link to="/admin/courses" className="text-sm font-bold text-zinc-500 hover:text-zinc-900 transition-all">
                  Voir tout
                </Link>
              </div>
              <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm">
                {recentCourses.length > 0 ? (
                  recentCourses.map((course, index) => (
                    <Link
                      key={course.id}
                      to={`/admin/courses/edit/${course.id}`}
                      className={`p-4 flex items-center justify-between hover:bg-zinc-50 transition-all ${index !== recentCourses.length - 1 ? 'border-b border-zinc-100' : ''}`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-zinc-100 rounded-xl flex items-center justify-center">
                          <BookOpen className="w-5 h-5 text-zinc-500" />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-zinc-900">{course.title}</div>
                          <div className="text-xs text-zinc-500">Mis à jour le {formatDate(course.updatedAt || course.createdAt)}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${getStatusClasses(course.status)}`}>
                          {getStatusLabel(course.status)}
                        </span>
                        <ChevronRight className="w-4 h-4 text-zinc-300" />
                      </div>
                    </Link>
                  ))
                ) : (
                  <div className="p-10 text-sm text-zinc-500 text-center">Aucun cours n’a encore été créé.</div>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-bold text-zinc-900">Actions rapides</h2>
              <div className="bg-zinc-900 p-6 rounded-2xl text-white space-y-3">
                {quickLinks.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="block p-3 bg-zinc-800 rounded-xl text-sm font-bold hover:bg-zinc-700 transition-all"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
