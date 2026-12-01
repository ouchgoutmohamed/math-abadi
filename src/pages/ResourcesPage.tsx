import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Download, Eye, FileText, ExternalLink, Search, Database, Calculator, Book, Loader2, AlertCircle } from 'lucide-react';
import { SEO } from '../components/SEO';
import { DocumentLink, useDocumentPreview } from '../components/DocumentLink';
import { DocumentThumbnail } from '../components/DocumentThumbnail';
import { getDrivePreviewUrl } from '../lib/driveFiles';
import { resourceService } from '../lib/firestore';
import { getPrimaryResourceLink, hasResourceLink, type Resource } from '../admin/types';

function formatResourceDate(value: Resource['createdAt']) {
  if (!value) {
    return 'Récemment';
  }

  if (typeof value === 'string') {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? 'Récemment' : parsed.toLocaleDateString('fr-FR');
  }

  if (value instanceof Date) {
    return value.toLocaleDateString('fr-FR');
  }

  if (typeof value === 'object' && 'toDate' in value && typeof value.toDate === 'function') {
    return value.toDate().toLocaleDateString('fr-FR');
  }

  return 'Récemment';
}

const ResourcesPage = () => {
  const [resources, setResources] = useState<Resource[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');
  const preview = useDocumentPreview('ressources');

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await resourceService.getResources();
      // Les jeux QCM se jouent depuis la page de leur leçon.
      setResources((data || []).filter((resource) => resource.type !== 'quiz'));
    } catch (error) {
      console.error('Error fetching resources:', error);
      setError('Impossible de charger les ressources publiées.');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredResources = resources.filter((res) => 
    res.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="container mx-auto px-4 py-12 space-y-16">
      <SEO 
        title="Ressources Mathématiques"
        description="Bibliothèque de ressources gratuites : PDF, vidéos, examens nationaux et outils pour les mathématiques."
      />

      <div className="text-center max-w-3xl mx-auto space-y-6">
        <h1 className="text-4xl md:text-6xl font-bold text-text-primary">Bibliothèque de Ressources</h1>
        <p className="text-xl text-text-secondary leading-relaxed">
          Tout ce dont vous avez besoin pour réussir vos études de mathématiques au Maroc, regroupé en un seul endroit.
        </p>
      </div>

      {/* Featured Resources Categories */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { title: 'Examens Nationaux', desc: 'Archives complètes du Baccalauréat marocain depuis 2010.', icon: Database, color: 'text-info', bg: 'bg-info-soft', to: '/exams' },
          { title: 'Outils de Calcul', desc: 'Ressources et documents de travail publiés.', icon: Calculator, color: 'text-secondary', bg: 'bg-secondary-soft', to: '#resources-list' },
          { title: 'Fiches de Révision', desc: 'Résumés de cours condensés pour une révision rapide.', icon: Book, color: 'text-accent', bg: 'bg-accent-soft', to: '#resources-list' },
        ].map((res, i) => (
          <motion.div
            key={res.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-surface p-8 rounded-[40px] border border-border shadow-sm hover:shadow-xl transition-all group"
          >
            <div className={`w-16 h-16 ${res.bg} ${res.color} rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform`}>
              <res.icon className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold text-text-primary mb-4">{res.title}</h3>
            <p className="text-text-secondary mb-8 leading-relaxed">{res.desc}</p>
            {res.to.startsWith('/') ? (
              <Link to={res.to} className="flex items-center gap-2 text-sm font-bold text-text-primary group-hover:gap-3 transition-all">
                Explorer <ExternalLink className="w-4 h-4" />
              </Link>
            ) : (
              <a href={res.to} className="flex items-center gap-2 text-sm font-bold text-text-primary group-hover:gap-3 transition-all">
                Explorer <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </motion.div>
        ))}
      </div>

      {/* Resource List Section */}
      <div id="resources-list" className="bg-surface rounded-[48px] border border-border shadow-sm overflow-hidden">
        <div className="p-8 md:p-12 border-b border-border-light flex flex-col md:flex-row md:items-center justify-between gap-6">
          <h2 className="text-3xl font-bold text-text-primary">Derniers Documents</h2>
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-text-tertiary" />
            <input 
              type="text" 
              placeholder="Rechercher un document..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-surface-muted border border-border-light rounded-2xl text-sm focus:ring-2 focus:ring-primary transition-all outline-none"
            />
          </div>
        </div>
        
        <div className="divide-y divide-border-light">
          {isLoading ? (
            <div className="p-20 flex justify-center">
              <Loader2 className="w-8 h-8 text-text-primary animate-spin" />
            </div>
          ) : error ? (
            <div className="p-12 text-center space-y-4">
              <div className="w-16 h-16 bg-error-soft rounded-full flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6 text-error" />
              </div>
              <p className="text-text-secondary">{error}</p>
              <button onClick={() => void fetchResources()} className="font-bold underline text-text-primary">
                Réessayer
              </button>
            </div>
          ) : filteredResources.length > 0 ? (
            filteredResources.map((doc) => {
              const link = getPrimaryResourceLink(doc);
              const openDoc = () =>
                preview.open({ title: doc.title, previewUrl: getDrivePreviewUrl(link) as string, downloadUrl: link });
              return (
              <div key={doc.id} className="p-6 flex items-center justify-between gap-4 hover:bg-surface-muted transition-all group">
                <div className="flex items-center gap-4 min-w-0">
                  {getDrivePreviewUrl(link) ? (
                    <DocumentThumbnail url={link} onOpen={openDoc} />
                  ) : (
                    <div className="w-12 h-12 shrink-0 bg-surface-strong rounded-xl flex items-center justify-center text-text-tertiary group-hover:bg-primary group-hover:text-white transition-all">
                      <FileText className="w-6 h-6" />
                    </div>
                  )}
                    <div className="min-w-0">
                      <div className="font-bold text-text-primary">{doc.title}</div>
                      <div className="text-xs text-text-tertiary mt-1">
                        {doc.type || 'PDF'} • {doc.size || 'N/A'} • Ajouté {formatResourceDate(doc.createdAt)}
                      </div>
                    </div>
                  </div>
                {hasResourceLink(doc) && (
                  <DocumentLink
                    url={link}
                    title={doc.title}
                    onOpen={preview.open}
                    previewLabel={`${doc.title} : aperçu`}
                    downloadLabel={`${doc.title} : télécharger`}
                    className="shrink-0 p-3 hover:bg-surface-strong rounded-xl transition-colors"
                  >
                    {getDrivePreviewUrl(link) ? (
                      <Eye className="w-5 h-5 text-text-secondary" />
                    ) : (
                      <Download className="w-5 h-5 text-text-secondary" />
                    )}
                  </DocumentLink>
                )}
              </div>
              );
            })
          ) : (
            <div className="p-20 text-center text-text-secondary italic">
              Aucun document trouvé.
            </div>
          )}
        </div>
      </div>

      {preview.element}
    </div>
  );
};

export default ResourcesPage;
