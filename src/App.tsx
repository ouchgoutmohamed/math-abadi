import { Suspense, lazy, useEffect } from 'react';
import { MotionConfig } from 'motion/react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { Layout } from './components/Layout';
import { Skeleton } from './components/Skeleton';
import { AdminLayout } from './admin/components/AdminLayout';
import { AnalyticsTracker } from './components/AnalyticsTracker';
import { ScrollToTop } from './components/ScrollToTop';

import { ProtectedRoute } from './admin/components/ProtectedRoute';
import { AuthProvider } from './admin/context/AuthContext';

const loadLevelPage = () => import('./pages/LevelPage');
const loadCoursePage = () => import('./pages/CoursePage');
const loadCurriculumPage = () => import('./pages/CurriculumPage');

const Home = lazy(() => import('./pages/Home'));
const CurriculumPage = lazy(loadCurriculumPage);
const CyclePage = lazy(() => import('./pages/CyclePage'));
const LevelPage = lazy(loadLevelPage);
const ChapterPage = lazy(() => import('./pages/ChapterPage'));
const CoursePage = lazy(loadCoursePage);
const QuizPage = lazy(() => import('./pages/QuizPage'));
const ExercisesPage = lazy(() => import('./pages/ExercisesPage'));
const DevoirPage = lazy(() => import('./pages/DevoirPage'));
const ExamsPage = lazy(() => import('./pages/ExamsPage'));
const ResourcesPage = lazy(() => import('./pages/ResourcesPage'));
const SectionRoute = lazy(() => import('./pages/SlugRoutes').then((module) => ({ default: module.SectionRoute })));
const LessonRoute = lazy(() => import('./pages/SlugRoutes').then((module) => ({ default: module.LessonRoute })));
const OlympiadHomePage = lazy(() => import('./pages/olympiades/OlympiadHomePage'));
const OlympiadLevelPage = lazy(() => import('./pages/olympiades/OlympiadLevelPage'));
const OlympiadThemePage = lazy(() => import('./pages/olympiades/OlympiadThemePage'));
const OlympiadSeriesPage = lazy(() => import('./pages/olympiades/OlympiadSeriesPage'));
const OlympiadQuizPage = lazy(() => import('./pages/olympiades/OlympiadQuizPage'));
const OlympiadMockTestsPage = lazy(() => import('./pages/olympiades/OlympiadMockTestsPage'));
const OlympiadMockTestPage = lazy(() => import('./pages/olympiades/OlympiadMockTestPage'));
const OlympiadTeachersPage = lazy(() => import('./pages/olympiades/OlympiadTeachersPage'));
const OlympiadParentsPage = lazy(() => import('./pages/olympiades/OlympiadParentsPage'));
const OlympiadGlossaryPage = lazy(() => import('./pages/olympiades/OlympiadGlossaryPage'));
const OlympiadCalendarPage = lazy(() => import('./pages/olympiades/OlympiadCalendarPage'));
const AdminCompetitionEventList = lazy(() => import('./admin/pages/Olympiades/CompetitionEventList'));
const AdminCompetitionEventForm = lazy(() => import('./admin/pages/Olympiades/CompetitionEventForm'));
const DevoirRoute = lazy(() => import('./pages/SlugRoutes').then((module) => ({ default: module.DevoirRoute })));

// Admin Pages
const AdminLogin = lazy(() => import('./admin/pages/Login'));
const AdminDashboard = lazy(() => import('./admin/pages/Dashboard'));
const AdminCourseList = lazy(() => import('./admin/pages/Courses/CourseList'));
const AdminCourseForm = lazy(() => import('./admin/pages/Courses/CourseForm'));
const AdminChapterList = lazy(() => import('./admin/pages/Chapters/ChapterList'));
const AdminChapterForm = lazy(() => import('./admin/pages/Chapters/ChapterForm'));
const AdminSubjectList = lazy(() => import('./admin/pages/Subjects/SubjectList'));
const AdminSubjectForm = lazy(() => import('./admin/pages/Subjects/SubjectForm'));
const AdminResourceList = lazy(() => import('./admin/pages/Resources/ResourceList'));
const AdminResourceForm = lazy(() => import('./admin/pages/Resources/ResourceForm'));
const AdminExerciseList = lazy(() => import('./admin/pages/Exercises/ExerciseList'));
const AdminExerciseForm = lazy(() => import('./admin/pages/Exercises/ExerciseForm'));
const AdminExamList = lazy(() => import('./admin/pages/Exams/ExamList'));
const AdminExamForm = lazy(() => import('./admin/pages/Exams/ExamForm'));
const AdminSettings = lazy(() => import('./admin/pages/Settings'));
const AdminMedia = lazy(() => import('./admin/pages/MediaLibrary'));
const AdminUsers = lazy(() => import('./admin/pages/Users/UserList'));
const AdminStatistics = lazy(() => import('./admin/pages/Statistics'));
const AdminOlympiadThemeList = lazy(() => import('./admin/pages/Olympiades/ThemeList'));
const AdminOlympiadThemeForm = lazy(() => import('./admin/pages/Olympiades/ThemeForm'));
const AdminOlympiadExerciseList = lazy(() => import('./admin/pages/Olympiades/OlympiadExerciseList'));
const AdminOlympiadExerciseForm = lazy(() => import('./admin/pages/Olympiades/OlympiadExerciseForm'));
const AdminOlympiadMockTestList = lazy(() => import('./admin/pages/Olympiades/MockTestList'));
const AdminOlympiadMockTestForm = lazy(() => import('./admin/pages/Olympiades/MockTestForm'));

const LoadingPage = () => (
  <div className="container mx-auto px-4 py-12">
    <Skeleton className="h-12 w-1/3 mb-8" />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      {[1, 2, 3].map(i => (
        <div key={i} className="space-y-4">
          <Skeleton className="aspect-video w-full rounded-xl" />
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ))}
    </div>
  </div>
);

const AppRoutes = () => {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');
  const isLogin = location.pathname === '/admin/login';

  if (isLogin) {
    return (
      <Suspense fallback={<LoadingPage />}>
        <Routes>
          <Route path="/admin/login" element={<AdminLogin />} />
        </Routes>
      </Suspense>
    );
  }

  if (isAdmin) {
    return (
      <ProtectedRoute>
        <AdminLayout>
          <Suspense fallback={<LoadingPage />}>
            <Routes>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/courses" element={<AdminCourseList />} />
              <Route path="/admin/courses/new" element={<AdminCourseForm />} />
              <Route path="/admin/courses/edit/:id" element={<AdminCourseForm />} />
              <Route path="/admin/chapters" element={<AdminChapterList />} />
              <Route path="/admin/chapters/new" element={<AdminChapterForm />} />
              <Route path="/admin/chapters/edit/:id" element={<AdminChapterForm />} />
              <Route path="/admin/subjects" element={<AdminSubjectList />} />
              <Route path="/admin/subjects/new" element={<AdminSubjectForm />} />
              <Route path="/admin/subjects/edit/:id" element={<AdminSubjectForm />} />
              <Route path="/admin/resources" element={<AdminResourceList />} />
              <Route path="/admin/resources/new" element={<AdminResourceForm />} />
              <Route path="/admin/resources/edit/:id" element={<AdminResourceForm />} />
              <Route path="/admin/exercises" element={<AdminExerciseList />} />
              <Route path="/admin/exercises/new" element={<AdminExerciseForm />} />
              <Route path="/admin/exercises/edit/:id" element={<AdminExerciseForm />} />
              <Route path="/admin/exams" element={<AdminExamList />} />
              <Route path="/admin/exams/new" element={<AdminExamForm />} />
              <Route path="/admin/exams/edit/:id" element={<AdminExamForm />} />
              <Route path="/admin/olympiades" element={<AdminExamList category="olympiade" />} />
              <Route path="/admin/olympiades/new" element={<AdminExamForm category="olympiade" />} />
              <Route path="/admin/olympiades/edit/:id" element={<AdminExamForm category="olympiade" />} />
              <Route path="/admin/olympiades-themes" element={<AdminOlympiadThemeList />} />
              <Route path="/admin/olympiades-themes/new" element={<AdminOlympiadThemeForm />} />
              <Route path="/admin/olympiades-themes/edit/:id" element={<AdminOlympiadThemeForm />} />
              <Route path="/admin/olympiades-exercices" element={<AdminOlympiadExerciseList />} />
              <Route path="/admin/olympiades-exercices/new" element={<AdminOlympiadExerciseForm />} />
              <Route path="/admin/olympiades-exercices/edit/:id" element={<AdminOlympiadExerciseForm />} />
              <Route path="/admin/olympiades-tests-blancs" element={<AdminOlympiadMockTestList />} />
              <Route path="/admin/olympiades-tests-blancs/new" element={<AdminOlympiadMockTestForm />} />
              <Route path="/admin/olympiades-tests-blancs/edit/:id" element={<AdminOlympiadMockTestForm />} />
              <Route path="/admin/olympiades-calendrier" element={<AdminCompetitionEventList />} />
              <Route path="/admin/olympiades-calendrier/new" element={<AdminCompetitionEventForm />} />
              <Route path="/admin/olympiades-calendrier/edit/:id" element={<AdminCompetitionEventForm />} />
              <Route path="/admin/concours" element={<AdminExamList category="concours" />} />
              <Route path="/admin/concours/new" element={<AdminExamForm category="concours" />} />
              <Route path="/admin/concours/edit/:id" element={<AdminExamForm category="concours" />} />
              <Route path="/admin/settings" element={<AdminSettings />} />
              <Route path="/admin/media" element={<AdminMedia />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/statistics" element={<AdminStatistics />} />
              <Route path="/admin/*" element={<AdminDashboard />} />
            </Routes>
          </Suspense>
        </AdminLayout>
      </ProtectedRoute>
    );
  }

  return (
    <Layout>
      <Suspense fallback={<LoadingPage />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/curriculum" element={<CurriculumPage />} />
          <Route path="/curriculum/:cycleId" element={<CyclePage />} />
          <Route path="/curriculum/:cycleId/:levelId" element={<LevelPage />} />
          <Route path="/curriculum/:cycleId/:levelId/course/:courseId" element={<CoursePage />} />
          <Route path="/curriculum/:cycleId/:levelId/course/:courseId/jeu/:quizId" element={<QuizPage />} />
          <Route path="/curriculum/:cycleId/:levelId/:chapterId" element={<ChapterPage />} />
          <Route path="/curriculum/:cycleId/:levelId/:chapterId/:courseId" element={<CoursePage />} />
          <Route path="/exercises" element={<ExercisesPage />} />
          <Route path="/exercises/:exerciseId" element={<DevoirPage />} />
          <Route path="/exams" element={<ExamsPage category="national" />} />
          <Route path="/olympiades" element={<OlympiadHomePage />} />
          <Route path="/olympiades/annales" element={<ExamsPage category="olympiade" />} />
          <Route path="/olympiades/enseignants" element={<OlympiadTeachersPage />} />
          <Route path="/olympiades/parents" element={<OlympiadParentsPage />} />
          <Route path="/olympiades/glossaire" element={<OlympiadGlossaryPage />} />
          <Route path="/olympiades/calendrier" element={<OlympiadCalendarPage />} />
          <Route path="/olympiades/tests-blancs" element={<OlympiadMockTestsPage />} />
          <Route path="/olympiades/tests-blancs/:levelId" element={<OlympiadMockTestsPage />} />
          <Route path="/olympiades/tests-blancs/:levelId/:number" element={<OlympiadMockTestPage />} />
          <Route path="/olympiades/:levelId" element={<OlympiadLevelPage />} />
          <Route path="/olympiades/:levelId/:domain" element={<OlympiadLevelPage />} />
          <Route path="/olympiades/:levelId/:domain/:themeSlug" element={<OlympiadThemePage />} />
          <Route path="/olympiades/:levelId/:domain/:themeSlug/jeu/:quizId" element={<OlympiadQuizPage />} />
          <Route path="/olympiades/:levelId/:domain/:themeSlug/:seriesType" element={<OlympiadSeriesPage />} />
          <Route path="/concours" element={<ExamsPage category="concours" />} />
          <Route path="/resources" element={<ResourcesPage />} />
          {/* Adresses lisibles : /tronc-commun, /tronc-commun/arithmetique-dans-n, /tronc-commun/devoirs/devoir-1-semestre-1 */}
          <Route path="/:sectionSlug" element={<SectionRoute />} />
          <Route path="/:sectionSlug/:lessonSlug" element={<LessonRoute />} />
          <Route path="/:sectionSlug/devoirs/:devoirSlug" element={<DevoirRoute />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </Suspense>
    </Layout>
  );
};

/** Charge en arrière-plan les pages les plus visitées : le premier clic est instantané. */
function usePrefetchMainPages() {
  useEffect(() => {
    const prefetch = () => {
      void loadCurriculumPage();
      void loadLevelPage();
      void loadCoursePage();
    };
    const idle = (window as Window & { requestIdleCallback?: (callback: () => void) => number }).requestIdleCallback;
    if (idle) {
      idle(prefetch);
    } else {
      const timer = window.setTimeout(prefetch, 2000);
      return () => window.clearTimeout(timer);
    }
  }, []);
}

export default function App() {
  usePrefetchMainPages();

  return (
    <HelmetProvider>
      <AuthProvider>
        <Router>
          <MotionConfig reducedMotion="user">
            <ScrollToTop />
            <AnalyticsTracker />
            <AppRoutes />
          </MotionConfig>
        </Router>
      </AuthProvider>
    </HelmetProvider>
  );
}
