export interface Resource {
  id: string;
  title: string;
  type: 'pdf' | 'video' | 'exercise' | 'exam';
  url: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  content: string;
  objectives: string[];
  pdfUrl: string;
  youtubeUrl: string;
  difficulty: 'Débutant' | 'Intermédiaire' | 'Avancé' | 'Expert';
  duration: string;
  tags: string[];
  exercises: Resource[];
  exams: Resource[];
}

export interface Chapter {
  id: string;
  title: string;
  description: string;
  courses: Course[];
}

export interface Level {
  id: string;
  name: string;
  chapters: Chapter[];
}

export interface Cycle {
  id: string;
  name: string;
  levels: Level[];
}

export const CURRICULUM: Cycle[] = [
  {
    id: 'college',
    name: 'Collège',
    levels: [
      {
        id: '1apic',
        name: '1ère année',
        chapters: [
          {
            id: 'nombres-decimaux',
            title: 'Nombres décimaux et opérations',
            description: 'Maîtriser les opérations de base sur les nombres décimaux.',
            courses: [
              {
                id: 'priorites-operatoires',
                title: 'Priorités opératoires',
                description: 'Apprendre l\'ordre des opérations dans un calcul sans parenthèses.',
                content: 'Le contenu du cours sur les priorités opératoires...',
                objectives: ['Connaître les règles de priorité', 'Calculer des expressions complexes'],
                pdfUrl: '#',
                youtubeUrl: 'https://youtube.com/watch?v=example',
                difficulty: 'Débutant',
                duration: '45 min',
                tags: ['Calcul', 'Nombres'],
                exercises: [{ id: 'ex1', title: 'Série d\'exercices 1', type: 'exercise', url: '#' }],
                exams: []
              }
            ]
          },
          { id: 'fractions', title: 'Les fractions', description: 'Comprendre et manipuler les écritures fractionnaires.', courses: [] }
        ]
      },
      { id: '2apic', name: '2ème année', chapters: [] },
      {
        id: '3apic',
        name: '3ème année',
        chapters: [
          {
            id: 'equations',
            title: 'Équations et Inéquations',
            description: 'Résolution d\'équations du premier degré à une inconnue et problèmes associés.',
            courses: [
              {
                id: 'equations-base',
                title: 'Introduction aux équations',
                description: 'Comprendre le concept d\'égalité et d\'inconnue.',
                content: '# Introduction aux équations\n\nUne équation est une égalité comportant une ou plusieurs inconnues...',
                objectives: ['Résoudre des équations simples', 'Mettre en équation un problème'],
                pdfUrl: '#',
                youtubeUrl: 'https://youtube.com/watch?v=example',
                difficulty: 'Intermédiaire',
                duration: '1h 30min',
                tags: ['Algèbre', 'Équations'],
                exercises: [],
                exams: []
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'lycee',
    name: 'Lycée',
    levels: [
      { id: 'tc', name: 'Tronc Commun', chapters: [] },
      { id: '1bac', name: '1ère année Bac', chapters: [] },
      {
        id: '2bac',
        name: '2ème année Bac',
        chapters: [
          {
            id: 'limites-continuite',
            title: 'Limites et Continuité',
            description: 'Étude approfondie des limites de fonctions et de la continuité en un point.',
            courses: [
              {
                id: 'limites-usuelles',
                title: 'Limites usuelles et opérations',
                description: 'Calculer des limites en utilisant les formes indéterminées.',
                content: '# Limites et Continuité\n\n## 1. Limites usuelles\n\nLes limites de base à connaître...',
                objectives: ['Calculer des limites complexes', 'Lever les indéterminations'],
                pdfUrl: '#',
                youtubeUrl: 'https://youtube.com/watch?v=example',
                difficulty: 'Avancé',
                duration: '2h',
                tags: ['Analyse', 'Bac'],
                exercises: [],
                exams: []
              }
            ]
          }
        ]
      }
    ]
  }
];
