export interface ExternalLink {
  id: 'linkedin' | 'github' | 'resume';
  label: string;
  subtitle: string;
  url: string;
  isAsset?: boolean;
}

export interface CreativeInterest {
  label: string;
  note: string;
}

export interface PersonalProfile {
  fullName: string;
  firstName: string;
  lastName: string;
  role: string;
  location: string;
  email: string;
  cgpa: string;
  resumePdfPath: string;
  resumeDownloadName: string;
  languages: Array<{language: string; proficiency: string}>;
  aboutLead: string;
  aboutParagraphs: string[];
  marqueePhrases: string[];
  creativeInterests: CreativeInterest[];
  links: ExternalLink[];
}

export const personalProfile: PersonalProfile = {
  fullName: 'Fizzah Imtiaz',
  firstName: 'Fizzah',
  lastName: 'Imtiaz',
  role: 'Computer Science Undergraduate',
  location: 'Karachi, Pakistan',
  email: 'fizzahimtiaz.5@gmail.com',
  cgpa: '3.57 / 4.00',
  resumePdfPath: 'assets/documents/Fizzah-Resume.pdf',
  resumeDownloadName: 'Fizzah-Imtiaz-Resume.pdf',
  languages: [
    {language: 'Urdu', proficiency: 'Native'},
    {language: 'English', proficiency: 'Professional'},
  ],
  aboutLead:
    'A Computer Science undergraduate building at the quiet intersection of structured systems, visual composition, and human curiosity.',
  aboutParagraphs: [
    'My technical work is rooted in core computer science—C++ memory models and custom priority structures, normalized SQL Server databases, and interactive desktop and web interfaces—shaped alongside an enduring appreciation for art, photography, fashion, and music.',
    'Rather than treating engineering and visual taste as separate worlds, I approach software as an exercise in clarity: clean data structures underneath, thoughtful hierarchy on the surface, and deliberate restraint in every detail.',
    'Currently pursuing a Bachelor of Computer Science at Muhammad Ali Jinnah University (CGPA: 3.57 / 4.00), I continue exploring artificial intelligence, UI/UX systems, business strategy, and experimental digital craft.',
  ],
  marqueePhrases: [
    'Curiosity creates possibilities',
    'Art meets technology',
    'Structured logic with visual warmth',
    'Designing with intention',
    'Learning through building',
  ],
  creativeInterests: [
    {label: 'Art', note: 'Composition, form, and tactile visual balance'},
    {label: 'Photography', note: 'Framing light, quiet stillness, and perspective'},
    {label: 'Fashion', note: 'Silhouette, textile harmony, and proportion'},
    {label: 'Aesthetics', note: 'Pastel restraint and archival editorial rhythm'},
    {label: 'Music', note: 'Tempo, pacing, and atmospheric cadence'},
    {label: 'Business', note: 'Product viability and strategic thinking'},
    {label: 'Artificial Intelligence', note: 'Intelligent workflows and human-centered curiosity'},
    {label: 'UI/UX', note: 'Intuitive spatial interfaces and interactive craft'},
  ],
  links: [
    {
      id: 'linkedin',
      label: 'LinkedIn',
      subtitle: 'linkedin.com/in/fizzahimtiaz',
      url: 'https://www.linkedin.com/in/fizzahimtiaz/',
    },
    {
      id: 'github',
      label: 'GitHub',
      subtitle: 'github.com/thatgirlfizzah',
      url: 'https://github.com/thatgirlfizzah',
    },
    {
      id: 'resume',
      label: 'Curriculum Vitae (PDF)',
      subtitle: 'Original résumé · Verified CGPA 3.57 / 4.00',
      url: 'assets/documents/Fizzah-Resume.pdf',
      isAsset: true,
    },
  ],
};
