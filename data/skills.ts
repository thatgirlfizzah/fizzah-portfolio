export type ObservatoryDomainId = 'systems' | 'databases' | 'interfaces';

export interface SkillEntry {
  id: string;
  name: string;
  domain: ObservatoryDomainId;
  category: 'Programming & Algorithms' | 'Databases & Architecture' | 'Interfaces & Documentation';
  statedProficiency: 'Intermediate' | 'Beginner' | null;
  standingLabel: string;
  appliedIn: Array<{slug: string; title: string}>;
  note: string;
  tint: string;
  accentHexLight: string;
  accentHexDark: string;
  nodePosition: [number, number, number];
  geometryRole: 'lattice' | 'heap' | 'node' | 'prism' | 'cylinder' | 'schema' | 'frame' | 'grid' | 'folio';
}

export interface ObservatoryDomainMeta {
  id: ObservatoryDomainId;
  index: string;
  title: string;
  shortLabel: string;
  summary: string;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  accentVar: string;
}

export const observatoryDomains: ObservatoryDomainMeta[] = [
  {
    id: 'systems',
    index: 'I',
    title: 'Programming & Algorithms',
    shortLabel: 'Systems & Logic',
    summary:
      'Memory-aware C++ engineering, object-oriented abstractions, Max-Heap scheduling, linked lists, and introductory Python exploration.',
    cameraPosition: [-1.85, 1.15, 5.1],
    cameraTarget: [-1.35, 0.25, 0.15],
    accentVar: 'var(--blush-pink)',
  },
  {
    id: 'databases',
    index: 'II',
    title: 'Databases & Architecture',
    shortLabel: 'Data & SQL',
    summary:
      'Normalized relational schema modeling in Microsoft SQL Server with stored procedures, DML triggers, scalar functions, and multi-table queries.',
    cameraPosition: [0.1, 1.4, 5.2],
    cameraTarget: [0.05, 0.35, -0.2],
    accentVar: 'var(--powder-blue)',
  },
  {
    id: 'interfaces',
    index: 'III',
    title: 'Interfaces & Documentation',
    shortLabel: 'UI, Desktop & Docs',
    summary:
      'Event-driven Windows Forms desktop applications in C#/.NET and C++/CLI, responsive Bootstrap layouts, and structured project documentation.',
    cameraPosition: [1.95, 1.05, 5.1],
    cameraTarget: [1.35, 0.15, 0.2],
    accentVar: 'var(--mint-green)',
  },
];

export const skillEntries: SkillEntry[] = [
  {
    id: 'cpp',
    name: 'C++',
    domain: 'systems',
    category: 'Programming & Algorithms',
    statedProficiency: 'Intermediate',
    standingLabel: 'Intermediate',
    appliedIn: [
      {slug: 'linked-list-memory-allocator', title: 'Linked List Memory Allocator'},
      {slug: 'hospital-patient-scheduling', title: 'Hospital Patient Scheduling System'},
      {slug: 'hotel-management-system', title: 'Hotel Management System'},
    ],
    note: 'Manual memory modeling, pointers, file stream persistence, and algorithmic problem solving across three major coursework systems.',
    tint: 'var(--blush-pink)',
    accentHexLight: '#BD6C73',
    accentHexDark: '#B48386',
    nodePosition: [-1.75, 0.65, 0.35],
    geometryRole: 'lattice',
  },
  {
    id: 'oop-cpp',
    name: 'OOP in C++',
    domain: 'systems',
    category: 'Programming & Algorithms',
    statedProficiency: null,
    standingLabel: 'Applied in Projects',
    appliedIn: [
      {slug: 'hospital-patient-scheduling', title: 'Hospital Patient Scheduling System'},
      {slug: 'hotel-management-system', title: 'Hotel Management System'},
    ],
    note: 'Encapsulation, modular class hierarchies, and clean separation between record state and application workflows.',
    tint: 'var(--soft-peach)',
    accentHexLight: '#C48358',
    accentHexDark: '#B99278',
    nodePosition: [-1.15, -0.25, 0.62],
    geometryRole: 'prism',
  },
  {
    id: 'data-structures',
    name: 'Data Structures',
    domain: 'systems',
    category: 'Programming & Algorithms',
    statedProficiency: null,
    standingLabel: 'Applied in Projects',
    appliedIn: [
      {slug: 'hospital-patient-scheduling', title: 'Hospital Patient Scheduling System'},
      {slug: 'linked-list-memory-allocator', title: 'Linked List Memory Allocator'},
    ],
    note: 'Custom Max-Heap priority queue with O(1) root peek, linked list block chains, and dynamic node traversal.',
    tint: 'var(--dusty-rose)',
    accentHexLight: '#B2636B',
    accentHexDark: '#9D6E72',
    nodePosition: [-1.52, 0.12, -0.45],
    geometryRole: 'heap',
  },
  {
    id: 'python',
    name: 'Python',
    domain: 'systems',
    category: 'Programming & Algorithms',
    statedProficiency: 'Beginner',
    standingLabel: 'Beginner',
    appliedIn: [],
    note: 'Foundational scripting, algorithmic exercises, and ongoing exploration toward artificial intelligence workflows.',
    tint: 'var(--warm-beige)',
    accentHexLight: '#9B7F58',
    accentHexDark: '#A8967B',
    nodePosition: [-0.82, 0.85, -0.18],
    geometryRole: 'node',
  },
  {
    id: 'sql-server',
    name: 'SQL & Microsoft SQL Server',
    domain: 'databases',
    category: 'Databases & Architecture',
    statedProficiency: null,
    standingLabel: 'Applied in Projects',
    appliedIn: [{slug: 'esports-enterprise-management', title: 'Esports Enterprise Management System'}],
    note: 'Stored procedures, DML triggers, scalar-valued functions, and complex multi-table analytical queries.',
    tint: 'var(--powder-blue)',
    accentHexLight: '#4F7F99',
    accentHexDark: '#6E91A1',
    nodePosition: [-0.22, 0.58, -0.32],
    geometryRole: 'cylinder',
  },
  {
    id: 'dbms',
    name: 'DBMS & Database Design',
    domain: 'databases',
    category: 'Databases & Architecture',
    statedProficiency: null,
    standingLabel: 'Coursework & Project Practice',
    appliedIn: [{slug: 'esports-enterprise-management', title: 'Esports Enterprise Management System'}],
    note: 'Normalized relational schema architecture, entity-relationship modeling, and constraint integrity enforcement.',
    tint: 'var(--pastel-lavender)',
    accentHexLight: '#7C669C',
    accentHexDark: '#8F7FA6',
    nodePosition: [0.34, -0.12, -0.05],
    geometryRole: 'schema',
  },
  {
    id: 'csharp-dotnet',
    name: 'C# / .NET',
    domain: 'interfaces',
    category: 'Interfaces & Documentation',
    statedProficiency: null,
    standingLabel: 'Applied in Projects',
    appliedIn: [{slug: 'esports-enterprise-management', title: 'Esports Enterprise Management System'}],
    note: 'Desktop enterprise administration development connecting Windows Forms controls to SQL Server procedures.',
    tint: 'var(--mint-green)',
    accentHexLight: '#5E865C',
    accentHexDark: '#7C967A',
    nodePosition: [1.15, 0.62, 0.28],
    geometryRole: 'frame',
  },
  {
    id: 'cpp-cli-winforms',
    name: 'C++/CLI & Windows Forms',
    domain: 'interfaces',
    category: 'Interfaces & Documentation',
    statedProficiency: null,
    standingLabel: 'Applied in Projects',
    appliedIn: [
      {slug: 'hotel-management-system', title: 'Hotel Management System'},
      {slug: 'esports-enterprise-management', title: 'Esports Enterprise Management System'},
    ],
    note: 'Event-driven graphical desktop forms for customer intake, reservations, billing, and validated administration.',
    tint: 'var(--muted-sage)',
    accentHexLight: '#4F7350',
    accentHexDark: '#6A8065',
    nodePosition: [1.72, -0.08, 0.42],
    geometryRole: 'frame',
  },
  {
    id: 'html-css',
    name: 'HTML & CSS',
    domain: 'interfaces',
    category: 'Interfaces & Documentation',
    statedProficiency: 'Beginner',
    standingLabel: 'Beginner',
    appliedIn: [{slug: 'saltn-pepper-clone', title: "Salt'n Pepper Restaurant Website Clone"}],
    note: 'Semantic multi-section page architecture, editorial spacing, and responsive styling rules.',
    tint: 'var(--butter-yellow)',
    accentHexLight: '#B59238',
    accentHexDark: '#B8A568',
    nodePosition: [1.45, 0.16, -0.42],
    geometryRole: 'grid',
  },
  {
    id: 'bootstrap',
    name: 'Bootstrap',
    domain: 'interfaces',
    category: 'Interfaces & Documentation',
    statedProficiency: null,
    standingLabel: 'Applied in Projects',
    appliedIn: [{slug: 'saltn-pepper-clone', title: "Salt'n Pepper Restaurant Website Clone"}],
    note: 'Responsive grid breakpoints, navigation bars, image carousels, and multi-column section layouts.',
    tint: 'var(--soft-peach)',
    accentHexLight: '#BC855E',
    accentHexDark: '#A8866C',
    nodePosition: [0.92, -0.45, 0.12],
    geometryRole: 'grid',
  },
  {
    id: 'ms-office',
    name: 'MS Office & Documentation',
    domain: 'interfaces',
    category: 'Interfaces & Documentation',
    statedProficiency: null,
    standingLabel: 'Core Practice',
    appliedIn: [],
    note: 'Structured technical reporting, project planning documentation, and business presentation materials.',
    tint: 'var(--warm-parchment)',
    accentHexLight: '#897962',
    accentHexDark: '#9A9282',
    nodePosition: [1.85, 0.65, -0.18],
    geometryRole: 'folio',
  },
];

export function getSkillById(id: string | null | undefined): SkillEntry {
  return skillEntries.find((s) => s.id === id) ?? skillEntries[0];
}
