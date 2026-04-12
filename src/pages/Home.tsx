import React from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { BookOpen, GraduationCap, Youtube, FileText, ChevronRight, Star, Users, Clock, Play } from 'lucide-react';
import { SEO } from '../components/SEO';
import { CURRICULUM } from '../data/curriculum';

const Home = () => {
  return (
    <div className="space-y-24 pb-20">
      <SEO 
        title="MathMaroc - Excellence en Mathématiques au Maroc"
        description="Cours, exercices et ressources gratuites de mathématiques pour le collège et le lycée au Maroc."
      />

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-100 to-white -z-10" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-zinc-900/5 rounded-full blur-3xl -z-10" />
        
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-zinc-200 rounded-full text-xs font-bold uppercase tracking-widest text-zinc-500 mb-8 shadow-sm"
          >
            <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
            <span>Plateforme #1 au Maroc</span>
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-bold tracking-tight text-zinc-900 mb-8 leading-[1.1]"
          >
            Maîtrisez les Mathématiques <br />
            <span className="text-zinc-400">avec Excellence.</span>
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-zinc-500 max-w-2xl mx-auto mb-12 leading-relaxed"
          >
            Accédez gratuitement à des cours structurés, des exercices corrigés et des vidéos explicatives conformes au programme marocain.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-wrap justify-center gap-4"
          >
            <Link to="/curriculum/college/3apic" className="px-8 py-4 bg-zinc-900 text-white rounded-2xl font-bold hover:bg-zinc-800 transition-all shadow-xl shadow-zinc-900/20 flex items-center gap-2 group">
              Commencer par le Collège <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/curriculum/lycee/2bac" className="px-8 py-4 bg-white border border-zinc-200 text-zinc-900 rounded-2xl font-bold hover:bg-zinc-50 transition-all flex items-center gap-2">
              Préparer le Bac <ChevronRight className="w-5 h-5" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Quick Access Grid */}
      <section className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {CURRICULUM.map((cycle, i) => (
            <motion.div
              key={cycle.id}
              initial={{ opacity: 0, x: i === 0 ? -20 : 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-white p-8 rounded-[32px] border border-zinc-200 shadow-sm hover:shadow-xl transition-all group"
            >
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 bg-zinc-900 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  {cycle.id === 'college' ? <GraduationCap className="text-white w-8 h-8" /> : <BookOpen className="text-white w-8 h-8" />}
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-zinc-900">{cycle.name}</h2>
                  <p className="text-zinc-500 text-sm">Programme officiel marocain</p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3">
                {cycle.levels.map(level => (
                  <Link 
                    key={level.id}
                    to={`/curriculum/${cycle.id}/${level.id}`}
                    className="flex items-center justify-between p-4 bg-zinc-50 rounded-2xl hover:bg-zinc-900 hover:text-white transition-all group/item"
                  >
                    <span className="font-bold">{level.name}</span>
                    <ChevronRight className="w-5 h-5 text-zinc-300 group-hover/item:text-white transition-colors" />
                  </Link>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Popular Chapters */}
      <section className="container mx-auto px-4">
        <div className="flex items-end justify-between mb-12">
          <div>
            <h2 className="text-3xl font-bold text-zinc-900">Chapitres Populaires</h2>
            <p className="text-zinc-500 mt-2">Les sujets les plus consultés par les élèves.</p>
          </div>
          <Link to="/curriculum/college/3apic" className="text-sm font-bold text-zinc-400 hover:text-zinc-900 transition-colors flex items-center gap-1">
            Tout voir <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { title: 'Équations et Inéquations', level: '3ème année Collège', icon: FileText, color: 'bg-blue-500' },
            { title: 'Limites et Continuité', level: '2ème année Bac', icon: Star, color: 'bg-purple-500' },
            { title: 'Nombres Complexes', level: '2ème année Bac', icon: BookOpen, color: 'bg-orange-500' },
          ].map((chapter, i) => (
            <motion.div
              key={chapter.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-white p-6 rounded-3xl border border-zinc-200 hover:border-zinc-900 transition-all group cursor-pointer"
            >
              <div className={`w-12 h-12 ${chapter.color} bg-opacity-10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                <chapter.icon className={`w-6 h-6 ${chapter.color.replace('bg-', 'text-')}`} />
              </div>
              <h3 className="text-xl font-bold text-zinc-900 mb-2">{chapter.title}</h3>
              <p className="text-sm text-zinc-500 mb-6">{chapter.level}</p>
              <div className="flex items-center justify-between pt-6 border-t border-zinc-50">
                <div className="flex items-center gap-2 text-xs font-bold text-zinc-400">
                  <Play className="w-3 h-3" /> 12 Vidéos
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-zinc-400">
                  <FileText className="w-3 h-3" /> 8 PDF
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-zinc-900 py-24 text-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-12 text-center">
            {[
              { label: 'Cours Gratuits', value: '150+', icon: BookOpen },
              { label: 'Exercices Corrigés', value: '2500+', icon: FileText },
              { label: 'Vidéos YouTube', value: '800+', icon: Youtube },
              { label: 'Élèves par mois', value: '50k+', icon: Users },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="text-4xl md:text-5xl font-bold mb-2">{stat.value}</div>
                <div className="text-zinc-400 font-medium">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4">
        <div className="bg-zinc-100 rounded-[48px] p-12 md:p-24 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-zinc-200 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
          <h2 className="text-4xl md:text-5xl font-bold text-zinc-900 mb-8">Prêt à exceller en maths ?</h2>
          <p className="text-xl text-zinc-500 max-w-2xl mx-auto mb-12">
            Rejoignez des milliers d'élèves marocains qui utilisent MathMaroc pour réussir leurs examens.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/curriculum/lycee/2bac" className="px-10 py-5 bg-zinc-900 text-white rounded-2xl font-bold hover:bg-zinc-800 transition-all shadow-xl shadow-zinc-900/20">
              Accéder au Programme Bac
            </Link>
            <Link to="/resources" className="px-10 py-5 bg-white border border-zinc-200 text-zinc-900 rounded-2xl font-bold hover:bg-zinc-50 transition-all">
              Explorer les Ressources
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
