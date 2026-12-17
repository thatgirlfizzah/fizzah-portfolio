export interface EducationEntry {
  id: string;
  institution: string;
  program: string;
  period: string;
  highlight: string;
  details: string;
  tint: string;
}

export const educationEntries: EducationEntry[] = [
  {
    id: 'maju',
    institution: 'Muhammad Ali Jinnah University',
    program: 'Bachelor of Computer Science',
    period: '2024 – 2028',
    highlight: 'CGPA: 3.57 / 4.00',
    details:
      'Second year completed. Coursework spanning object-oriented programming, data structures and algorithms, database management systems, and software development.',
    tint: 'var(--blush-pink)',
  },
  {
    id: 'gdc-gulshan',
    institution: 'Government Degree College Gulshan-e-Iqbal',
    program: 'Pre-Engineering',
    period: 'Completed prior to 2024',
    highlight: 'Foundational Sciences',
    details:
      'Focused on mathematics, physics, and analytical problem-solving foundations leading into undergraduate computer science.',
    tint: 'var(--mint-green)',
  },
];
