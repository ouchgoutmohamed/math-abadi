import type { Exam, ExamScope } from '../admin/types';

/** Les 12 régions du Maroc (examens régionaux de 3e année collège et de 1re année bac). */
export const MOROCCO_REGIONS: Array<{ id: string; name: string }> = [
  { id: 'tanger-tetouan-al-hoceima', name: 'Tanger-Tétouan-Al Hoceïma' },
  { id: 'oriental', name: 'L’Oriental' },
  { id: 'fes-meknes', name: 'Fès-Meknès' },
  { id: 'rabat-sale-kenitra', name: 'Rabat-Salé-Kénitra' },
  { id: 'beni-mellal-khenifra', name: 'Béni Mellal-Khénifra' },
  { id: 'casablanca-settat', name: 'Casablanca-Settat' },
  { id: 'marrakech-safi', name: 'Marrakech-Safi' },
  { id: 'draa-tafilalet', name: 'Drâa-Tafilalet' },
  { id: 'souss-massa', name: 'Souss-Massa' },
  { id: 'guelmim-oued-noun', name: 'Guelmim-Oued Noun' },
  { id: 'laayoune-sakia-el-hamra', name: 'Laâyoune-Sakia El Hamra' },
  { id: 'dakhla-oued-ed-dahab', name: 'Dakhla-Oued Ed-Dahab' },
];

export const EXAM_SCOPE_OPTIONS: Array<{ value: ExamScope; label: string; plural: string }> = [
  { value: 'national', label: 'National', plural: 'Nationaux' },
  { value: 'regional', label: 'Régional', plural: 'Régionaux' },
];

export function getRegionName(regionId?: string | null) {
  return MOROCCO_REGIONS.find((region) => region.id === regionId)?.name || '';
}

/**
 * National ou régional. Sans choix enregistré : régional si une région est indiquée
 * ou pour la 3e année collège et la 1re année bac (examens régionaux au Maroc), sinon national.
 */
export function getExamScope(exam: Pick<Exam, 'scope' | 'region' | 'levelId'>): ExamScope {
  if (exam.scope === 'national' || exam.scope === 'regional') return exam.scope;
  if (exam.region) return 'regional';
  return exam.levelId === '3apic' || exam.levelId === '1bac' ? 'regional' : 'national';
}
