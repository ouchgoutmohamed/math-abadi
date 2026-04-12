import React, { useEffect, useState } from 'react';
import { 
  ArrowLeft, 
  Save, 
  Eye, 
  Image as ImageIcon, 
  Plus, 
  CheckCircle2,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { cn } from '@/src/lib/utils';
import { doc, getDoc, setDoc, addDoc, collection, getDocs, query, orderBy, where } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../../../lib/firebase';
import { useAuth } from '../../context/AuthContext';

const CourseForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(!!id);
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: boolean }>({});
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    content: '',
    cycleId: 'college',
    levelId: '3apic',
    chapterId: '',
    filiereId: '',
    status: 'draft',
    difficulty: 'Intermédiaire',
    duration: '1h',
    youtubeUrl: '',
    pdfUrl: '',
    objectives: [] as string[],
    tags: [] as string[]
  });

  const [chapters, setChapters] = useState<any[]>([]);
  const [filieres, setFilieres] = useState<any[]>([]);

  useEffect(() => {
    fetchChapters();
    fetchFilieres();
    if (id) {
      fetchCourse();
    }
  }, [id]);

  const fetchChapters = async () => {
    try {
      const q = query(collection(db, 'chapters'), orderBy('title', 'asc'));
      const snapshot = await getDocs(q);
      setChapters(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error('Error fetching chapters:', error);
    }
  };

  const fetchFilieres = async () => {
    try {
      const q = query(collection(db, 'filieres'), where('isActive', '==', true), orderBy('order', 'asc'));
      const snapshot = await getDocs(q);
      setFilieres(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error('Error fetching filieres:', error);
    }
  };

  const fetchCourse = async () => {
    if (!id) return;
    try {
      const docRef = doc(db, 'courses', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setFormData(prev => ({ ...prev, ...data }));
      }
    } catch (error) {
      console.error('Error fetching course:', error);
    } finally {
      setIsFetching(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: 'pdfUrl') => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadProgress(prev => ({ ...prev, [field]: true }));
    try {
      const storageRef = ref(storage, `courses/${Date.now()}_${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);
      setFormData(prev => ({ ...prev, [field]: url }));
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('Erreur lors de l\'upload du fichier.');
    } finally {
      setUploadProgress(prev => ({ ...prev, [field]: false }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const courseData = {
        ...formData,
        updatedAt: new Date().toISOString(),
        authorId: user?.uid,
        authorName: user?.displayName || user?.email
      };

      if (id) {
        await setDoc(doc(db, 'courses', id), courseData);
      } else {
        await addDoc(collection(db, 'courses'), {
          ...courseData,
          createdAt: new Date().toISOString()
        });
      }
      navigate('/admin/courses');
    } catch (error) {
      console.error('Error saving course:', error);
      alert('Erreur lors de l\'enregistrement du cours.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-zinc-900 animate-spin" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            type="button"
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-zinc-100 rounded-xl transition-all text-zinc-500 hover:text-zinc-900"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-zinc-900">{id ? 'Modifier le cours' : 'Ajouter un cours'}</h1>
            <div className="flex items-center gap-2 text-sm text-zinc-500 mt-1">
              <Link to="/admin" className="hover:text-zinc-900">Admin</Link>
              <span>/</span>
              <Link to="/admin/courses" className="hover:text-zinc-900">Cours</Link>
              <span>/</span>
              <span className="text-zinc-900 font-medium">{id ? 'Modifier' : 'Nouveau'}</span>
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <button 
            type="submit" 
            disabled={isLoading}
            className="px-6 py-2 bg-zinc-900 text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-zinc-800 transition-all shadow-lg shadow-zinc-900/10 disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Enregistrer
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-900">Titre du cours</label>
              <input 
                type="text" 
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Ex: Les limites de suites numériques" 
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm focus:ring-2 focus:ring-zinc-900 transition-all outline-none"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-900">Description courte</label>
              <textarea 
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Un court résumé pour les cartes de cours..." 
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm focus:ring-2 focus:ring-zinc-900 transition-all outline-none resize-none"
              ></textarea>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-900">Contenu (Markdown / LaTeX)</label>
              <div className="border border-zinc-100 rounded-xl overflow-hidden">
                <textarea 
                  rows={12}
                  required
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Rédigez votre cours ici..." 
                  className="w-full px-4 py-4 bg-white text-sm focus:ring-0 transition-all outline-none resize-none font-mono"
                ></textarea>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm space-y-6">
            <h3 className="font-bold text-zinc-900">Ressources externes</h3>
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-900">Fichier PDF du cours</label>
                <div className="flex gap-4">
                  <input 
                    type="text" 
                    value={formData.pdfUrl}
                    onChange={(e) => setFormData({ ...formData, pdfUrl: e.target.value })}
                    placeholder="https://..." 
                    className="flex-grow px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm focus:ring-2 focus:ring-zinc-900 transition-all outline-none"
                  />
                  <div className="relative">
                    <input 
                      type="file" 
                      accept=".pdf"
                      onChange={(e) => handleFileUpload(e, 'pdfUrl')}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    <button 
                      type="button"
                      className="px-4 py-3 bg-zinc-100 text-zinc-900 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-zinc-200 transition-all"
                    >
                      {uploadProgress.pdfUrl ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                      Upload
                    </button>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-900">URL Vidéo YouTube</label>
                <input 
                  type="url" 
                  value={formData.youtubeUrl}
                  onChange={(e) => setFormData({ ...formData, youtubeUrl: e.target.value })}
                  placeholder="https://youtube.com/watch?v=..." 
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm focus:ring-2 focus:ring-zinc-900 transition-all outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Form */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm space-y-6">
            <h3 className="font-bold text-zinc-900">Publication</h3>
            
            <div className="space-y-3">
              <button 
                type="button"
                onClick={() => setFormData({ ...formData, status: 'published' })}
                className={cn(
                  "w-full flex items-center justify-between p-3 rounded-xl border transition-all",
                  formData.status === 'published' ? "bg-green-50 border-green-200 text-green-700" : "bg-white border-zinc-100 text-zinc-500 hover:border-zinc-200"
                )}
              >
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5" />
                  <span className="text-sm font-bold">Publié</span>
                </div>
                {formData.status === 'published' && <div className="w-2 h-2 bg-green-500 rounded-full"></div>}
              </button>

              <button 
                type="button"
                onClick={() => setFormData({ ...formData, status: 'draft' })}
                className={cn(
                  "w-full flex items-center justify-between p-3 rounded-xl border transition-all",
                  formData.status === 'draft' ? "bg-orange-50 border-orange-200 text-orange-700" : "bg-white border-zinc-100 text-zinc-500 hover:border-zinc-200"
                )}
              >
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-5 h-5" />
                  <span className="text-sm font-bold">Brouillon</span>
                </div>
                {formData.status === 'draft' && <div className="w-2 h-2 bg-orange-500 rounded-full"></div>}
              </button>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm space-y-6">
            <h3 className="font-bold text-zinc-900">Catégorisation</h3>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Cycle</label>
                <select 
                  value={formData.cycleId}
                  onChange={(e) => setFormData({ ...formData, cycleId: e.target.value })}
                  className="w-full px-4 py-2 bg-zinc-50 border border-zinc-100 rounded-xl text-sm focus:ring-2 focus:ring-zinc-900 transition-all outline-none"
                >
                  <option value="college">Collège</option>
                  <option value="lycee">Lycée</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Niveau</label>
                <select 
                  value={formData.levelId}
                  onChange={(e) => setFormData({ ...formData, levelId: e.target.value })}
                  className="w-full px-4 py-2 bg-zinc-50 border border-zinc-100 rounded-xl text-sm focus:ring-2 focus:ring-zinc-900 transition-all outline-none"
                >
                  <option value="1apic">1ère année Collège</option>
                  <option value="2apic">2ème année Collège</option>
                  <option value="3apic">3ème année Collège</option>
                  <option value="tc">Tronc Commun</option>
                  <option value="1bac">1ère année Bac</option>
                  <option value="2bac">2ème année Bac</option>
                </select>
              </div>

              {formData.cycleId === 'lycee' && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Filière</label>
                  <select 
                    value={formData.filiereId}
                    onChange={(e) => setFormData({ ...formData, filiereId: e.target.value })}
                    className="w-full px-4 py-2 bg-zinc-50 border border-zinc-100 rounded-xl text-sm focus:ring-2 focus:ring-zinc-900 transition-all outline-none"
                  >
                    <option value="">Tronc Commun / Toutes</option>
                    {filieres
                      .filter(f => f.levelIds.includes(formData.levelId))
                      .map(filiere => (
                        <option key={filiere.id} value={filiere.id}>{filiere.name}</option>
                      ))
                    }
                  </select>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Chapitre</label>
                <select 
                  required
                  value={formData.chapterId}
                  onChange={(e) => setFormData({ ...formData, chapterId: e.target.value })}
                  className="w-full px-4 py-2 bg-zinc-50 border border-zinc-100 rounded-xl text-sm focus:ring-2 focus:ring-zinc-900 transition-all outline-none"
                >
                  <option value="">Sélectionner un chapitre</option>
                  {chapters.map(chapter => (
                    <option key={chapter.id} value={chapter.id}>{chapter.title}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};

export default CourseForm;
