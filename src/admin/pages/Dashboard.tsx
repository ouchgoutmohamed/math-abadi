import React, { useEffect, useState } from 'react';
import { 
  BookOpen, 
  FileEdit, 
  Layers, 
  TrendingUp, 
  Plus, 
  Clock, 
  ChevronRight,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { collection, getDocs, query, limit, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState([
    { label: 'Cours totaux', value: '0', icon: BookOpen, color: 'bg-blue-500' },
    { label: 'Exercices', value: '0', icon: FileEdit, color: 'bg-purple-500' },
    { label: 'Ressources', value: '0', icon: Layers, color: 'bg-orange-500' },
    { label: 'Vues (30j)', value: '0', icon: TrendingUp, color: 'bg-green-500' },
  ]);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      // Fetch stats
      const coursesSnap = await getDocs(collection(db, 'courses'));
      const chaptersSnap = await getDocs(collection(db, 'chapters'));
      const resourcesSnap = await getDocs(collection(db, 'resources'));

      setStats([
        { label: 'Cours totaux', value: coursesSnap.size.toString(), icon: BookOpen, color: 'bg-blue-500' },
        { label: 'Chapitres', value: chaptersSnap.size.toString(), icon: FileEdit, color: 'bg-purple-500' },
        { label: 'Ressources', value: resourcesSnap.size.toString(), icon: Layers, color: 'bg-orange-500' },
        { label: 'Vues (30j)', value: '0', icon: TrendingUp, color: 'bg-green-500' },
      ]);

      // Fetch recent activity (last 5 courses)
      const q = query(collection(db, 'courses'), orderBy('updatedAt', 'desc'), limit(5));
      const activitySnap = await getDocs(q);
      setRecentActivity(activitySnap.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })));

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900">Tableau de bord</h1>
          <p className="text-zinc-500 mt-1">Bienvenue dans votre espace d'administration, {user?.displayName || 'Admin'}.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/admin/courses/new" className="px-4 py-2 bg-zinc-900 text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-zinc-800 transition-all">
            <Plus className="w-4 h-4" /> Nouveau cours
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="py-20 flex justify-center">
          <Loader2 className="w-8 h-8 text-zinc-900 animate-spin" />
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-xl ${stat.color} bg-opacity-10`}>
                    <stat.icon className={`w-6 h-6 ${stat.color.replace('bg-', 'text-')}`} />
                  </div>
                </div>
                <div className="text-2xl font-bold text-zinc-900">{stat.value}</div>
                <div className="text-sm text-zinc-500 font-medium">{stat.label}</div>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Recent Activity */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-zinc-900">Cours récents</h2>
                <Link to="/admin/courses" className="text-sm font-bold text-zinc-500 hover:text-zinc-900 transition-all">Voir tout</Link>
              </div>
              <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm">
                {recentActivity.length > 0 ? (
                  recentActivity.map((item, i) => (
                    <Link 
                      key={item.id} 
                      to={`/admin/courses/edit/${item.id}`}
                      className={`p-4 flex items-center justify-between hover:bg-zinc-50 transition-all ${i !== recentActivity.length - 1 ? 'border-b border-zinc-100' : ''}`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-zinc-100 rounded-xl flex items-center justify-center">
                          <BookOpen className="w-5 h-5 text-zinc-500" />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-zinc-900">{item.title}</div>
                          <div className="text-xs text-zinc-500">Mis à jour le {new Date(item.updatedAt).toLocaleDateString()}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                          item.status === 'published' ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-orange-600'
                        }`}>
                          {item.status === 'published' ? 'publié' : 'brouillon'}
                        </span>
                        <ChevronRight className="w-4 h-4 text-zinc-300" />
                      </div>
                    </Link>
                  ))
                ) : (
                  <div className="p-8 text-center text-zinc-500 text-sm italic">
                    Aucune activité récente.
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions / Alerts */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-zinc-900">Actions rapides</h2>
              <div className="bg-zinc-900 p-6 rounded-2xl text-white">
                <div className="grid grid-cols-1 gap-3">
                  <Link to="/admin/courses/new" className="p-3 bg-zinc-800 rounded-xl text-xs font-bold hover:bg-zinc-700 transition-all text-center flex items-center justify-center gap-2">
                    <Plus className="w-4 h-4" /> Nouveau cours
                  </Link>
                  <button className="p-3 bg-zinc-800 rounded-xl text-xs font-bold hover:bg-zinc-700 transition-all text-center">
                    Gérer les chapitres
                  </button>
                  <button className="p-3 bg-zinc-800 rounded-xl text-xs font-bold hover:bg-zinc-700 transition-all text-center">
                    Médiathèque
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
