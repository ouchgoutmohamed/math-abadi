import React from 'react';
import { Facebook, Globe, Instagram, Mail, Palette, Save, Share2, Twitter, Youtube } from 'lucide-react';
import { AdminErrorState, AdminLoadingState } from '../components/AdminStates';
import { settingsService } from '../../lib/firestore';
import { DEFAULT_SITE_SETTINGS } from '../types';
import type { SiteSettings } from '../types';
import { normalizeExternalFileUrl, parseFirebaseErrorMessage } from '../lib/utils';

const Settings = () => {
  const [formData, setFormData] = React.useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSaving, setIsSaving] = React.useState(false);
  const [error, setError] = React.useState('');
  const [successMessage, setSuccessMessage] = React.useState('');

  React.useEffect(() => {
    const fetchSettings = async () => {
      setIsLoading(true);
      setError('');
      try {
        setFormData(await settingsService.getSiteSettings());
      } catch (err) {
        console.error(err);
        setError('Impossible de charger les paramètres du site.');
      } finally {
        setIsLoading(false);
      }
    };

    void fetchSettings();
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    setError('');
    setSuccessMessage('');

    try {
      let logoUrl = normalizeExternalFileUrl(formData.logoUrl);

      await settingsService.saveSiteSettings({
        ...formData,
        logoUrl,
        logoPath: '',
      });

      setFormData((current) => ({ ...current, logoUrl, logoPath: '' }));
      setSuccessMessage('Paramètres enregistrés avec succès.');
    } catch (err) {
      console.error(err);
      setError(parseFirebaseErrorMessage(err) || 'La sauvegarde des paramètres a échoué.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <AdminLoadingState message="Chargement des paramètres..." />;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900">Paramètres du site</h1>
          <p className="text-zinc-500 mt-1">Toutes les sections ci-dessous sont maintenant sauvegardées dans Firestore.</p>
        </div>
        <button
          type="submit"
          disabled={isSaving}
          className="px-6 py-2 bg-zinc-900 text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-zinc-800 disabled:opacity-50"
        >
          <Save className="w-4 h-4" /> {isSaving ? 'Enregistrement...' : 'Enregistrer'}
        </button>
      </div>

      {error ? <AdminErrorState message={error} /> : null}
      {successMessage ? <div className="p-4 rounded-2xl bg-green-50 text-green-700 text-sm font-medium">{successMessage}</div> : null}

      <div className="grid grid-cols-1 gap-8">
        <section className="bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-zinc-100 flex items-center gap-3">
            <div className="p-2 bg-zinc-100 rounded-lg">
              <Globe className="w-5 h-5 text-zinc-600" />
            </div>
            <h2 className="font-bold text-zinc-900">Informations générales</h2>
          </div>
          <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-900">Nom du site</label>
              <input
                type="text"
                value={formData.siteName}
                onChange={(event) => setFormData((current) => ({ ...current, siteName: event.target.value }))}
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-900">Slogan</label>
              <input
                type="text"
                value={formData.tagline}
                onChange={(event) => setFormData((current) => ({ ...current, tagline: event.target.value }))}
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-bold text-zinc-900">Description SEO</label>
              <textarea
                rows={4}
                value={formData.seoDescription}
                onChange={(event) => setFormData((current) => ({ ...current, seoDescription: event.target.value }))}
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none resize-none focus:ring-2 focus:ring-zinc-900"
              />
            </div>
          </div>
        </section>

        <section className="bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-zinc-100 flex items-center gap-3">
            <div className="p-2 bg-zinc-100 rounded-lg">
              <Palette className="w-5 h-5 text-zinc-600" />
            </div>
            <h2 className="font-bold text-zinc-900">Apparence & Branding</h2>
          </div>
          <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <label className="text-sm font-bold text-zinc-900">Logo principal</label>
              <div className="flex items-center gap-4">
                <div className="w-24 h-24 bg-zinc-100 rounded-2xl overflow-hidden flex items-center justify-center">
                  {formData.logoUrl ? <img src={formData.logoUrl} alt="Logo" className="w-full h-full object-cover" /> : <span className="text-zinc-400 text-xs">Aucun logo</span>}
                </div>
                <div className="space-y-3">
                  <p className="text-xs text-zinc-500">Mode liens uniquement: ajoute un logo via URL publique.</p>
                  <input
                    type="url"
                    value={formData.logoUrl}
                    onChange={(event) =>
                      setFormData((current) => ({
                        ...current,
                        logoUrl: event.target.value,
                        logoPath: '',
                      }))
                    }
                    onBlur={(event) => {
                      const normalizedUrl = normalizeExternalFileUrl(event.target.value);
                      if (normalizedUrl !== formData.logoUrl) {
                        setFormData((current) => ({
                          ...current,
                          logoUrl: normalizedUrl,
                          logoPath: '',
                        }));
                      }
                    }}
                    placeholder="Lien public web du logo ou partage Google Drive"
                    className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-900">Primaire</label>
                <input type="color" value={formData.primaryColor} onChange={(event) => setFormData((current) => ({ ...current, primaryColor: event.target.value }))} className="w-full h-12 rounded-xl" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-900">Secondaire</label>
                <input type="color" value={formData.secondaryColor} onChange={(event) => setFormData((current) => ({ ...current, secondaryColor: event.target.value }))} className="w-full h-12 rounded-xl" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-900">Accent</label>
                <input type="color" value={formData.accentColor} onChange={(event) => setFormData((current) => ({ ...current, accentColor: event.target.value }))} className="w-full h-12 rounded-xl" />
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-zinc-100 flex items-center gap-3">
            <div className="p-2 bg-zinc-100 rounded-lg">
              <Share2 className="w-5 h-5 text-zinc-600" />
            </div>
            <h2 className="font-bold text-zinc-900">Contact & Réseaux</h2>
          </div>
          <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="contactEmail" className="text-sm font-bold text-zinc-900">Email de contact</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  id="contactEmail"
                  type="email"
                  value={formData.contactEmail}
                  onChange={(event) => setFormData((current) => ({ ...current, contactEmail: event.target.value }))}
                  className="w-full pl-12 pr-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="youtubeUrl" className="text-sm font-bold text-zinc-900">Lien YouTube</label>
              <div className="relative">
                <Youtube className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  id="youtubeUrl"
                  type="url"
                  value={formData.youtubeUrl}
                  onChange={(event) => setFormData((current) => ({ ...current, youtubeUrl: event.target.value }))}
                  className="w-full pl-12 pr-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="instagramUrl" className="text-sm font-bold text-zinc-900">Lien Instagram</label>
              <div className="relative">
                <Instagram className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  id="instagramUrl"
                  type="url"
                  value={formData.instagramUrl}
                  onChange={(event) => setFormData((current) => ({ ...current, instagramUrl: event.target.value }))}
                  className="w-full pl-12 pr-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="facebookUrl" className="text-sm font-bold text-zinc-900">Lien Facebook</label>
              <div className="relative">
                <Facebook className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  id="facebookUrl"
                  type="url"
                  value={formData.facebookUrl}
                  onChange={(event) => setFormData((current) => ({ ...current, facebookUrl: event.target.value }))}
                  className="w-full pl-12 pr-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="twitterUrl" className="text-sm font-bold text-zinc-900">Lien X / Twitter</label>
              <div className="relative">
                <Twitter className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  id="twitterUrl"
                  type="url"
                  value={formData.twitterUrl}
                  onChange={(event) => setFormData((current) => ({ ...current, twitterUrl: event.target.value }))}
                  className="w-full pl-12 pr-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </form>
  );
};

export default Settings;
