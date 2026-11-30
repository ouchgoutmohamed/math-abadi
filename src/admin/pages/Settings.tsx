import React from 'react';
import { Globe, Mail, Palette, Save, Share2 } from 'lucide-react';
import { FacebookIcon, InstagramIcon, LinkedInIcon, TikTokIcon, XIcon, YouTubeIcon } from '../../components/SocialIcons';
import { AdminErrorState, AdminLoadingState } from '../components/AdminStates';
import { settingsService } from '../../lib/firestore';
import { DEFAULT_SITE_SETTINGS } from '../types';
import type { SiteSettings } from '../types';

/** Réseaux affichés en bas du site, dans le même ordre. */
const SOCIAL_FIELDS = [
  { key: 'facebookUrl', label: 'Lien Facebook', icon: FacebookIcon },
  { key: 'instagramUrl', label: 'Lien Instagram', icon: InstagramIcon },
  { key: 'tiktokUrl', label: 'Lien TikTok', icon: TikTokIcon },
  { key: 'youtubeUrl', label: 'Lien YouTube', icon: YouTubeIcon },
  { key: 'twitterUrl', label: 'Lien X', icon: XIcon },
  { key: 'linkedinUrl', label: 'Lien LinkedIn', icon: LinkedInIcon },
] as const;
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
          <h1 className="text-3xl font-bold text-text-primary">Paramètres du site</h1>
          <p className="text-text-secondary mt-1">Toutes les sections ci-dessous sont maintenant sauvegardées dans Firestore.</p>
        </div>
        <button
          type="submit"
          disabled={isSaving}
          className="px-6 py-2 bg-primary text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-primary-hover disabled:opacity-50"
        >
          <Save className="w-4 h-4" /> {isSaving ? 'Enregistrement...' : 'Enregistrer'}
        </button>
      </div>

      {error ? <AdminErrorState message={error} /> : null}
      {successMessage ? <div className="p-4 rounded-2xl bg-success-soft text-success text-sm font-medium">{successMessage}</div> : null}

      <div className="grid grid-cols-1 gap-8">
        <section className="bg-surface rounded-3xl border border-border shadow-sm overflow-hidden">
          <div className="p-6 border-b border-border-light flex items-center gap-3">
            <div className="p-2 bg-surface-strong rounded-lg">
              <Globe className="w-5 h-5 text-text-secondary" />
            </div>
            <h2 className="font-bold text-text-primary">Informations générales</h2>
          </div>
          <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-text-primary">Nom du site</label>
              <input
                type="text"
                value={formData.siteName}
                onChange={(event) => setFormData((current) => ({ ...current, siteName: event.target.value }))}
                className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-text-primary">Slogan</label>
              <input
                type="text"
                value={formData.tagline}
                onChange={(event) => setFormData((current) => ({ ...current, tagline: event.target.value }))}
                className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-bold text-text-primary">Description SEO</label>
              <textarea
                rows={4}
                value={formData.seoDescription}
                onChange={(event) => setFormData((current) => ({ ...current, seoDescription: event.target.value }))}
                className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none resize-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
        </section>

        <section className="bg-surface rounded-3xl border border-border shadow-sm overflow-hidden">
          <div className="p-6 border-b border-border-light flex items-center gap-3">
            <div className="p-2 bg-surface-strong rounded-lg">
              <Palette className="w-5 h-5 text-text-secondary" />
            </div>
            <h2 className="font-bold text-text-primary">Apparence & Branding</h2>
          </div>
          <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <label className="text-sm font-bold text-text-primary">Logo principal</label>
              <div className="flex items-center gap-4">
                <div className="w-24 h-24 bg-surface-strong rounded-2xl overflow-hidden flex items-center justify-center">
                  {formData.logoUrl ? <img src={formData.logoUrl} alt="Logo" className="w-full h-full object-cover" /> : <span className="text-text-tertiary text-xs">Aucun logo</span>}
                </div>
                <div className="space-y-3">
                  <p className="text-xs text-text-secondary">Mode liens uniquement: ajoute un logo via URL publique.</p>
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
                    className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-text-primary">Primaire</label>
                <input type="color" value={formData.primaryColor} onChange={(event) => setFormData((current) => ({ ...current, primaryColor: event.target.value }))} className="w-full h-12 rounded-xl" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-text-primary">Secondaire</label>
                <input type="color" value={formData.secondaryColor} onChange={(event) => setFormData((current) => ({ ...current, secondaryColor: event.target.value }))} className="w-full h-12 rounded-xl" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-text-primary">Accent</label>
                <input type="color" value={formData.accentColor} onChange={(event) => setFormData((current) => ({ ...current, accentColor: event.target.value }))} className="w-full h-12 rounded-xl" />
              </div>
            </div>
          </div>
        </section>

        <section className="bg-surface rounded-3xl border border-border shadow-sm overflow-hidden">
          <div className="p-6 border-b border-border-light flex items-center gap-3">
            <div className="p-2 bg-surface-strong rounded-lg">
              <Share2 className="w-5 h-5 text-text-secondary" />
            </div>
            <h2 className="font-bold text-text-primary">Contact & Réseaux</h2>
          </div>
          <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="contactEmail" className="text-sm font-bold text-text-primary">Email de contact</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-text-tertiary" />
                <input
                  id="contactEmail"
                  type="email"
                  value={formData.contactEmail}
                  onChange={(event) => setFormData((current) => ({ ...current, contactEmail: event.target.value }))}
                  className="w-full pl-12 pr-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
            {SOCIAL_FIELDS.map(({ key, label, icon: Icon }) => (
              <div key={key} className="space-y-2">
                <label htmlFor={key} className="text-sm font-bold text-text-primary">{label}</label>
                <div className="relative">
                  <Icon className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-text-tertiary" />
                  <input
                    id={key}
                    type="url"
                    value={formData[key] || ''}
                    onChange={(event) => setFormData((current) => ({ ...current, [key]: event.target.value }))}
                    className="w-full pl-12 pr-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </form>
  );
};

export default Settings;
