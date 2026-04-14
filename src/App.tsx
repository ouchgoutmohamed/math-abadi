import { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { Layout } from './components/Layout';
import { Skeleton } from './components/Skeleton';
import { AdminLayout } from './admin/components/AdminLayout';

import { ProtectedRoute } from './admin/components/ProtectedRoute';
import { AuthProvider } from './admin/context/AuthContext';

const Home = lazy(() => import('./pages/Home'));
const LevelPage = lazy(() => import('./pages/LevelPage'));
const ChapterPage = lazy(() => import('./pages/ChapterPage'));
const CoursePage = lazy(() => import('./pages/CoursePage'));
const ExercisesPage = lazy(() => import('./pages/ExercisesPage'));
const ExamsPage = lazy(() => import('./pages/ExamsPage'));
const ResourcesPage = lazy(() => import('./pages/ResourcesPage'));

// Admin Pages
const AdminLogin = lazy(() => import('./admin/pages/Login'));
const AdminDashboard = lazy(() => import('./admin/pages/Dashboard'));
const AdminCycleList = lazy(() => import('./admin/pages/Cycles/CycleList'));
const AdminCycleForm = lazy(() => import('./admin/pages/Cycles/CycleForm'));
const AdminLevelList = lazy(() => import('./admin/pages/Levels/LevelList'));
const AdminLevelForm = lazy(() => import('./admin/pages/Levels/LevelForm'));
const AdminCourseList = lazy(() => import('./admin/pages/Courses/CourseList'));
const AdminCourseForm = lazy(() => import('./admin/pages/Courses/CourseForm'));
const AdminChapterList = lazy(() => import('./admin/pages/Chapters/ChapterList'));
const AdminChapterForm = lazy(() => import('./admin/pages/Chapters/ChapterForm'));
const AdminFiliereList = lazy(() => import('./admin/pages/Filieres/FiliereList'));
const AdminFiliereForm = lazy(() => import('./admin/pages/Filieres/FiliereForm'));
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
              <Route path="/admin/cycles" element={<AdminCycleList />} />
              <Route path="/admin/cycles/new" element={<AdminCycleForm />} />
              <Route path="/admin/cycles/edit/:id" element={<AdminCycleForm />} />
              <Route path="/admin/levels" element={<AdminLevelList />} />
              <Route path="/admin/levels/new" element={<AdminLevelForm />} />
              <Route path="/admin/levels/edit/:id" element={<AdminLevelForm />} />
              <Route path="/admin/courses" element={<AdminCourseList />} />
              <Route path="/admin/courses/new" element={<AdminCourseForm />} />
              <Route path="/admin/courses/edit/:id" element={<AdminCourseForm />} />
              <Route path="/admin/chapters" element={<AdminChapterList />} />
              <Route path="/admin/chapters/new" element={<AdminChapterForm />} />
              <Route path="/admin/chapters/edit/:id" element={<AdminChapterForm />} />
              <Route path="/admin/filieres" element={<AdminFiliereList />} />
              <Route path="/admin/filieres/new" element={<AdminFiliereForm />} />
              <Route path="/admin/filieres/edit/:id" element={<AdminFiliereForm />} />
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
              <Route path="/admin/settings" element={<AdminSettings />} />
              <Route path="/admin/media" element={<AdminMedia />} />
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
          <Route path="/curriculum/:cycleId/:levelId" element={<LevelPage />} />
          <Route path="/curriculum/:cycleId/:levelId/:chapterId" element={<ChapterPage />} />
          <Route path="/curriculum/:cycleId/:levelId/:chapterId/:courseId" element={<CoursePage />} />
          <Route path="/exercises" element={<ExercisesPage />} />
          <Route path="/exams" element={<ExamsPage />} />
          <Route path="/resources" element={<ResourcesPage />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </Suspense>
    </Layout>
  );
};

export default function App() {
  return (
    <HelmetProvider>
      <AuthProvider>
        <Router>
          <AppRoutes />
        </Router>
      </AuthProvider>
    </HelmetProvider>
  );
}
