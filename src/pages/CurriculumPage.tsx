import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import { SEO } from '../components/SEO';
import { ProgrammeExplorer } from '../components/ProgrammeExplorer';

const CurriculumPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const cycleParam = searchParams.get('cycle') || undefined;

  return (
    <div className="container mx-auto px-4 py-12 space-y-10">
      <SEO
        title="Programme"
        description="Parcourez le programme marocain de mathématiques par cycle, par niveau et par filière, du collège au bac."
      />

      <div>
        <div className="flex items-center gap-2 text-text-tertiary font-bold uppercase tracking-widest text-xs mb-4">
          <GraduationCap className="w-4 h-4" />
          <span>Programme officiel marocain</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-text-primary">Le programme, du collège au bac</h1>
        <p className="text-text-secondary mt-4 max-w-xl leading-relaxed">
          Choisis ton cycle, puis ton niveau. Au lycée, accède directement à ta filière.
        </p>
      </div>

      <ProgrammeExplorer
        key={cycleParam || 'default'}
        variant="page"
        defaultCycleId={cycleParam}
        onCycleChange={(cycleId) => setSearchParams({ cycle: cycleId }, { replace: true })}
      />
    </div>
  );
};

export default CurriculumPage;
