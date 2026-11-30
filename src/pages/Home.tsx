import React from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Award, BookOpen, Youtube, FileText, ChevronRight, Landmark, Star, Trophy, Users, Play } from 'lucide-react';
import { SEO } from '../components/SEO';
import { ProgrammeExplorer } from '../components/ProgrammeExplorer';
import { EXAM_CATEGORIES } from '../lib/examCategories';
import type { ExamCategory } from '../admin/types';

const GO_FURTHER: Array<{ category: ExamCategory; icon: typeof Trophy; iconClass: string }> = [
  { category: 'olympiade', icon: Trophy, iconClass: 'bg-accent-soft text-accent' },
  { category: 'national', icon: Award, iconClass: 'bg-primary-soft text-primary' },
  { category: 'concours', icon: Landmark, iconClass: 'bg-secondary-soft text-secondary' },
];
import {
  courseService,
  cycleService,
  exerciseService,
  getPublishedCount,
  levelService,
  resourceService,
} from '../lib/firestore';
import type { Course, Cycle, Level } from '../admin/types';

function isCollegeCycle(cycle: Cycle) {
  const value = `${cycle.id} ${cycle.name}`.toLowerCase();
  return value.includes('college') || value.includes('collège');
}

function isLyceeCycle(cycle: Cycle) {
  const value = `${cycle.id} ${cycle.name}`.toLowerCase();
  return value.includes('lycee') || value.includes('lycée');
}

const Home = () => {
  const [cycles, setCycles] = React.useState<Cycle[]>([]);
  const [levels, setLevels] = React.useState<Level[]>([]);
  const [popularCourses, setPopularCourses] = React.useState<Course[]>([]);
  const [stats, setStats] = React.useState([
    { label: 'Cours publiés', value: '0+', icon: BookOpen },
    { label: 'Exercices publiés', value: '0+', icon: FileText },
    { label: 'Ressources', value: '0+', icon: Youtube },
    { label: 'Niveaux actifs', value: '0', icon: Users },
  ]);

  React.useEffect(() => {
    /**
     * SECURITE (audit E-02) : la page d'accueil telechargeait auparavant l'INTEGRALITE des
     * collections `courses`, `exercises` et `resources` a chaque visite anonyme, uniquement
     * pour afficher quatre compteurs et trois cours. Firestore facturant par document lu,
     * c'etait un vecteur de deni de service economique trivial a exploiter.
     *
     * Desormais : agregation serveur (1 lecture facturee par compteur) avec repli borne si
     * les regles refusent les requetes d'agregation.
     */
    const loadCounts = async () => {
      try {
        const [courses, exercises, resources] = await Promise.all([
          getPublishedCount('courses'),
          getPublishedCount('exercises'),
          getPublishedCount('resources'),
        ]);

        return { courses, exercises, resources, exact: true };
      } catch (error) {
        console.warn('Aggregation queries unavailable, falling back to a bounded read:', error);

        const [courseData, exerciseData, resourceData] = await Promise.all([
          courseService.getCourses({ maxResults: 100 }),
          exerciseService.getExercises(),
          resourceService.getResources(),
        ]);

        const isPublished = (item: { status?: string }) => item.status === 'published';

        return {
          courses: courseData.filter(isPublished).length,
          exercises: exerciseData.filter(isPublished).length,
          resources: resourceData.filter(isPublished).length,
          exact: false,
        };
      }
    };

    const loadHomeData = async () => {
      try {
        // `getCycles` / `getLevels` lisent la configuration academique locale : aucun cout Firestore.
        const [cycleData, levelData] = await Promise.all([
          cycleService.getCycles(),
          levelService.getLevels(),
        ]);

        const activeCycles = cycleData.filter((cycle) => cycle.isActive);
        const activeLevels = levelData.filter((level) => level.isActive);

        setCycles(activeCycles);
        setLevels(activeLevels);

        // Seuls quelques cours sont necessaires pour la section "Cours populaires".
        const featuredCourses = await courseService.getCourses({ maxResults: 24 });
        setPopularCourses(
          featuredCourses
            .filter(
              (course) =>
                course.status === 'published' &&
                activeCycles.some((cycle) => cycle.id === course.cycleId) &&
                activeLevels.some((level) => level.id === course.levelId)
            )
            .sort((left, right) => left.title.localeCompare(right.title))
            .slice(0, 3)
        );

        const counts = await loadCounts();
        setStats([
          { label: 'Cours publiés', value: `${counts.courses}+`, icon: BookOpen },
          { label: 'Exercices publiés', value: `${counts.exercises}+`, icon: FileText },
          { label: 'Ressources', value: `${counts.resources}+`, icon: Youtube },
          { label: 'Niveaux actifs', value: String(activeLevels.length), icon: Users },
        ]);
      } catch (error) {
        console.error('Unable to load homepage Firestore data:', error);
      }
    };

    void loadHomeData();
  }, []);

  const groupedCycles = cycles.map((cycle) => ({
    ...cycle,
    levels: levels
      .filter((level) => level.cycleId === cycle.id)
      .sort((left, right) => (left.order || 0) - (right.order || 0)),
  }));
  const collegeCycle = groupedCycles.find(isCollegeCycle) || groupedCycles[0];
  const lyceeCycle = groupedCycles.find(isLyceeCycle) || groupedCycles.find((cycle) => cycle.id !== collegeCycle?.id) || groupedCycles[0];
  const collegeStartLevel = collegeCycle?.levels[0] || groupedCycles[0]?.levels[0];
  const lyceeStartLevel = lyceeCycle?.levels[0] || groupedCycles[0]?.levels[0];
  const collegeStartLink =
    collegeCycle && collegeStartLevel ? `/curriculum/${collegeCycle.id}/${collegeStartLevel.id}` : '/resources';
  const lyceeStartLink =
    lyceeCycle && lyceeStartLevel ? `/curriculum/${lyceeCycle.id}/${lyceeStartLevel.id}` : '/resources';
  const allCoursesLink = collegeStartLink;

  return (
    <div className="space-y-24 pb-20">
      <SEO 
        title="Les maths pour tous, du collège au bac"
        description="Cours, exercices et ressources gratuites de mathématiques pour le collège et le lycée au Maroc."
      />

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-surface-strong to-surface -z-10" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-secondary/10 rounded-full blur-3xl -z-10" />
        
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-surface/90 border border-primary-soft rounded-full text-xs font-bold uppercase tracking-widest text-text-secondary mb-8 shadow-sm shadow-primary/5"
          >
            <Star className="w-3 h-3 text-accent fill-accent" />
            <span>Les maths pour tous, du collège au bac</span>
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-bold tracking-tight text-text-primary mb-8 leading-[1.1]"
          >
            Maîtrisez les Mathématiques <br />
            <span className="text-secondary">avec Excellence.</span>
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-text-secondary max-w-2xl mx-auto mb-12 leading-relaxed"
          >
            Accédez gratuitement à des cours structurés, des exercices corrigés et des vidéos explicatives conformes au programme marocain.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-wrap justify-center gap-4"
          >
            <Link to={collegeStartLink} className="px-8 py-4 bg-primary text-white rounded-2xl font-bold hover:bg-primary-hover transition-all shadow-xl shadow-primary/20 flex items-center gap-2 group">
              Commencer par le Collège <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to={lyceeStartLink} className="px-8 py-4 bg-surface border border-border text-text-primary rounded-2xl font-bold hover:bg-surface-muted transition-all flex items-center gap-2">
              Préparer le Bac <ChevronRight className="w-5 h-5" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Quick Access Grid */}
      <section className="container mx-auto px-4">
        <ProgrammeExplorer variant="home" />
      </section>

      {/* Aller plus loin : Olympiades, Examens nationaux, Préparation au concours */}
      <section className="container mx-auto px-4">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-text-primary">Aller plus loin</h2>
          <p className="text-text-secondary mt-2">Sujets corrigés pour se dépasser et préparer les grands rendez-vous.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {GO_FURTHER.map((item, i) => (
            <motion.div
              key={item.category}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
            >
              <Link
                to={EXAM_CATEGORIES[item.category].publicPath}
                className="group flex h-full flex-col rounded-3xl border border-border bg-surface p-6 hover:border-primary hover:shadow-lg transition-all"
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-5 ${item.iconClass}`}>
                  <item.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-text-primary group-hover:text-primary transition-colors">
                  {EXAM_CATEGORIES[item.category].label}
                </h3>
                <p className="mt-2 text-sm text-text-secondary leading-relaxed flex-grow">{EXAM_CATEGORIES[item.category].description}</p>
                <span className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-primary">
                  Découvrir <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Popular Courses */}
      <section className="container mx-auto px-4">
        <div className="flex items-end justify-between mb-12">
          <div>
            <h2 className="text-3xl font-bold text-text-primary">Cours Populaires</h2>
            <p className="text-text-secondary mt-2">Les cours les plus utiles pour avancer rapidement.</p>
          </div>
          <Link to={allCoursesLink} className="text-sm font-bold text-text-tertiary hover:text-primary transition-colors flex items-center gap-1">
            Tout voir <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {popularCourses.map((course, i) => (
            <Link
              key={course.id}
              to={`/curriculum/${course.cycleId}/${course.levelId}/course/${course.id}`}
              className="block"
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-surface p-6 rounded-3xl border border-border hover:border-primary transition-all group cursor-pointer"
              >
                <div className="w-12 h-12 bg-primary-soft rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <BookOpen className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold text-text-primary mb-2">{course.title}</h3>
                <p className="text-sm text-text-secondary mb-6">{levels.find((level) => level.id === course.levelId)?.name || 'Programme officiel'}</p>
                <div className="flex items-center justify-between pt-6 border-t border-border-light">
                  <div className="flex items-center gap-2 text-xs font-bold text-text-tertiary">
                    <Play className="w-3 h-3" /> Contenu publié
                  </div>
                  <div className="flex items-center gap-2 text-xs font-bold text-text-tertiary">
                    <FileText className="w-3 h-3" /> {course.difficulty}
                  </div>
                </div>
              </motion.div>
            </Link>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-primary py-24 text-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-12 text-center">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="text-4xl md:text-5xl font-bold mb-2">{stat.value}</div>
                <div className="text-primary-soft font-medium">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4">
        <div className="bg-gradient-to-br from-surface to-surface-strong border border-border shadow-sm rounded-[48px] p-12 md:p-24 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-secondary-soft rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
          <h2 className="text-4xl md:text-5xl font-bold text-text-primary mb-8">Prêt à exceller en maths ?</h2>
          <p className="text-xl text-text-secondary max-w-2xl mx-auto mb-12">
            Rejoignez des milliers d'élèves marocains qui utilisent Abadi Maths pour réussir leurs examens.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to={lyceeStartLink} className="px-10 py-5 bg-primary text-white rounded-2xl font-bold hover:bg-primary-hover transition-all shadow-xl shadow-primary/20">
              Accéder au Programme Bac
            </Link>
            <Link to="/resources" className="px-10 py-5 bg-surface border border-border text-text-primary rounded-2xl font-bold hover:bg-surface-muted transition-all">
              Explorer les Ressources
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
