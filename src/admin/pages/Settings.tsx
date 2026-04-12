import React from 'react';
import { 
  Globe, 
  Mail, 
  Palette, 
  Shield, 
  Share2, 
  Save,
  Layout,
  Smartphone
} from 'lucide-react';
import { motion } from 'motion/react';

const Settings = () => {
  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900">Paramètres du site</h1>
          <p className="text-zinc-500 mt-1">Configurez les informations générales et l'apparence de votre plateforme.</p>
        </div>
        <button className="px-6 py-2 bg-zinc-900 text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-zinc-800 transition-all shadow-lg shadow-zinc-900/10">
          <Save className="w-4 h-4" /> Enregistrer les modifications
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {/* General Settings */}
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
                defaultValue="EduVantage"
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm focus:ring-2 focus:ring-zinc-900 transition-all outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-900">Slogan</label>
              <input 
                type="text" 
                defaultValue="Les mathématiques accessibles à tous."
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm focus:ring-2 focus:ring-zinc-900 transition-all outline-none"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-bold text-zinc-900">Description SEO (Meta Description)</label>
              <textarea 
                rows={3}
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm focus:ring-2 focus:ring-zinc-900 transition-all outline-none resize-none"
              >Plateforme pédagogique gratuite proposant des cours, exercices et vidéos de mathématiques du collège au lycée.</textarea>
            </div>
          </div>
        </section>

        {/* Appearance */}
        <section className="bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-zinc-100 flex items-center gap-3">
            <div className="p-2 bg-zinc-100 rounded-lg">
              <Palette className="w-5 h-5 text-zinc-600" />
            </div>
            <h2 className="font-bold text-zinc-900">Apparence & Branding</h2>
          </div>
          <div className="p-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="space-y-4">
                <label className="text-sm font-bold text-zinc-900">Logo principal</label>
                <div className="aspect-square w-32 bg-zinc-900 rounded-2xl flex items-center justify-center relative group cursor-pointer">
                  <div className="text-white font-bold text-2xl">EV</div>
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all rounded-2xl flex items-center justify-center">
                    <span className="text-[10px] text-white font-bold uppercase tracking-wider">Changer</span>
                  </div>
                </div>
              </div>
              <div className="space-y-4 md:col-span-2">
                <label className="text-sm font-bold text-zinc-900">Couleurs de la marque</label>
                <div className="flex gap-4">
                  <div className="space-y-2">
                    <div className="w-12 h-12 bg-zinc-900 rounded-xl border border-zinc-200"></div>
                    <div className="text-[10px] font-bold text-zinc-400 text-center">Primaire</div>
                  </div>
                  <div className="space-y-2">
                    <div className="w-12 h-12 bg-white rounded-xl border border-zinc-200"></div>
                    <div className="text-[10px] font-bold text-zinc-400 text-center">Secondaire</div>
                  </div>
                  <div className="space-y-2">
                    <div className="w-12 h-12 bg-green-500 rounded-xl border border-zinc-200"></div>
                    <div className="text-[10px] font-bold text-zinc-400 text-center">Accent</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Contact & Social */}
        <section className="bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-zinc-100 flex items-center gap-3">
            <div className="p-2 bg-zinc-100 rounded-lg">
              <Share2 className="w-5 h-5 text-zinc-600" />
            </div>
            <h2 className="font-bold text-zinc-900">Contact & Réseaux Sociaux</h2>
          </div>
          <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-900">Email de contact</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input 
                  type="email" 
                  defaultValue="contact@eduvantage.fr"
                  className="w-full pl-12 pr-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm focus:ring-2 focus:ring-zinc-900 transition-all outline-none"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-900">Lien YouTube</label>
              <input 
                type="text" 
                defaultValue="https://youtube.com/@mathsettiques"
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm focus:ring-2 focus:ring-zinc-900 transition-all outline-none"
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Settings;
