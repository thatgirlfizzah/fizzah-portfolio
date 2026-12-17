export type ProjectVisualKind =
  | 'heap-priority'
  | 'relational-db'
  | 'editorial-web'
  | 'linked-memory'
  | 'hotel-winforms';

export interface ProjectItem {
  id: string;
  slug: string;
  index: string;
  title: string;
  shortTitle: string;
  category: 'Systems & Algorithms' | 'Database & Desktop' | 'Web & Interface';
  featured: boolean;
  technologies: string[];
  summary: string;
  accentColor: string;
  surfaceColor: string;
  visualKind: ProjectVisualKind;
  caseStudy: {
    overview: string;
    objective: string;
    problem: string;
    technicalApproach: string;
    implementationDetails: string[];
    learningOutcomes: string[];
  };
}

export const projects: ProjectItem[] = [
  {
    id: 'hospital-patient-scheduling',
    slug: 'hospital-patient-scheduling',
    index: '01',
    title: 'Hospital Patient Scheduling System',
    shortTitle: 'Hospital Scheduling',
    category: 'Systems & Algorithms',
    featured: true,
    technologies: ['C++', 'Custom Max-Heap', 'Linked Lists', 'File Handling'],
    summary:
      'Priority-based hospital scheduling application engineered in C++ using a custom Max-Heap for O(1) access to the highest-priority patient alongside linked lists and file persistence.',
    accentColor: 'var(--dusty-rose)',
    surfaceColor: 'var(--tint-rose)',
    visualKind: 'heap-priority',
    caseStudy: {
      overview:
        'A C++ hospital triage and patient scheduling application designed around urgency-first ordering so critical cases surface immediately without scanning an entire queue.',
      objective:
        'Model priority-driven patient intake while maintaining structured medical records across program runs.',
      problem:
        'Linear queues treat urgent and routine arrivals identically or require O(n) scans to locate the highest-severity patient.',
      technicalApproach:
        'Implemented a custom Max-Heap priority structure paired with linked lists for flexible record organization and file handling for persistent medical history.',
      implementationDetails: [
        'Custom Max-Heap array tree providing O(1) peek access to the highest-priority patient.',
        'Heapify-up insertion and heapify-down extraction to preserve priority invariants after intake or discharge.',
        'Linked list structures integrated to maintain patient medical record entries.',
        'File handling routines in C++ to store and retrieve patient records.',
      ],
      learningOutcomes: [
        'Translating asymptotic complexity (O(1) priority peek, O(log n) scheduling updates) into real C++ data structures.',
        'Coordinating multiple structures (Max-Heap + linked lists) cleanly in memory.',
        'Persisting structured records reliably using file streams.',
      ],
    },
  },
  {
    id: 'esports-enterprise-management',
    slug: 'esports-enterprise-management',
    index: '02',
    title: 'Esports Enterprise Management System',
    shortTitle: 'Esports Enterprise (EEMS)',
    category: 'Database & Desktop',
    featured: true,
    technologies: ['C#', '.NET', 'Windows Forms', 'SQL Server'],
    summary:
      'Windows Forms administration platform built with C# .NET and SQL Server, featuring a normalized relational database, stored procedures, DML triggers, scalar functions, and input validation.',
    accentColor: 'var(--powder-blue)',
    surfaceColor: 'var(--tint-sky)',
    visualKind: 'relational-db',
    caseStudy: {
      overview:
        'An administrative desktop system (EEMS) developed as a Database & C# Developer to manage esports franchise operations on top of a structured SQL Server backend.',
      objective:
        'Unify franchise, roster, and operational records in a consistent desktop application backed by database-enforced integrity.',
      problem:
        'Multi-entity franchise operations easily drift into inconsistent states without normalized tables, transactional routines, and client-side validation.',
      technicalApproach:
        'Designed a normalized relational schema in SQL Server and connected it to a C# .NET Windows Forms frontend using stored procedures, DML triggers, scalar-valued functions, and multi-table queries.',
      implementationDetails: [
        'Normalized relational database schema eliminating redundant entity storage.',
        'Stored procedures encapsulating repeatable administrative read/write workflows.',
        'DML triggers maintaining automated consistency rules on table updates.',
        'Scalar-valued functions and complex multi-table SQL queries powering operational views.',
        'Input validation across Windows Forms controls prior to database execution.',
      ],
      learningOutcomes: [
        'Connecting C# .NET Windows Forms interfaces cleanly with SQL Server.',
        'Balancing application-level validation with server-side triggers and constraints.',
        'Writing maintainable multi-table queries and reusable SQL routines.',
      ],
    },
  },
  {
    id: 'saltn-pepper-clone',
    slug: 'saltn-pepper-clone',
    index: '03',
    title: "Salt'n Pepper Restaurant Website Clone",
    shortTitle: "Salt'n Pepper Clone",
    category: 'Web & Interface',
    featured: true,
    technologies: ['HTML', 'CSS', 'Bootstrap'],
    summary:
      'Responsive hospitality website reconstruction built with HTML, CSS, and Bootstrap, featuring structured navigation, image carousels, franchise listings, and curated restaurant sections.',
    accentColor: 'var(--butter-yellow)',
    surfaceColor: 'var(--tint-butter)',
    visualKind: 'editorial-web',
    caseStudy: {
      overview:
        "A front-end web reconstruction of the Salt'n Pepper restaurant website focused on responsive multi-section layout, visual rhythm, and clean navigation.",
      objective:
        'Recreate a complete hospitality brand storefront with adaptable grids, interactive carousels, and clear franchise directories.',
      problem:
        'Hospitality websites combine dense visual photography, promotional sliders, and multi-location franchise details that must remain legible across desktop and mobile screens.',
      technicalApproach:
        'Structured semantic HTML sections styled with custom CSS and Bootstrap grid/carousel components to preserve responsive alignment.',
      implementationDetails: [
        'Responsive navigation bar adapting cleanly across desktop and narrow viewports.',
        'Interactive image carousels highlighting featured dining presentations.',
        'Structured franchise listings and distinct restaurant sections.',
        'Consistent spacing and column hierarchy powered by Bootstrap and custom CSS rules.',
      ],
      learningOutcomes: [
        'Translating visual hospitality layouts into responsive HTML and CSS structure.',
        'Working with Bootstrap grid breakpoints and carousel components.',
        'Maintaining visual clarity across multi-section editorial pages.',
      ],
    },
  },
  {
    id: 'linked-list-memory-allocator',
    slug: 'linked-list-memory-allocator',
    index: '04',
    title: 'Linked List-Based Memory Allocation Simulator',
    shortTitle: 'Memory Allocation Simulator',
    category: 'Systems & Algorithms',
    featured: false,
    technologies: ['C++', 'Linked Lists', 'Dynamic Memory Modeling'],
    summary:
      'C++ simulation of dynamic memory management using linked lists, supporting memory block allocation and release while demonstrating fundamental allocation strategies.',
    accentColor: 'var(--pastel-lavender)',
    surfaceColor: 'var(--tint-lavender)',
    visualKind: 'linked-memory',
    caseStudy: {
      overview:
        'A systems-focused C++ simulation modeling how an allocator tracks contiguous memory regions, carves blocks on request, and reclaims freed space using linked list nodes.',
      objective:
        'Make low-level dynamic memory allocation behavior observable and testable through an explicit linked-node model.',
      problem:
        'Dynamic allocation and fragmentation are difficult to reason about conceptually without seeing how block metadata pointers evolve on each allocation and release.',
      technicalApproach:
        'Represented memory segments as linked list nodes tracking block size, state, and adjacency so allocation and deallocation operations visibly update the block chain.',
      implementationDetails: [
        'Linked list node representation tracking free and allocated memory blocks.',
        'Support for dynamic block allocation requests and block release.',
        'Demonstrates fundamental memory allocation techniques and block management.',
      ],
      learningOutcomes: [
        'Deepening intuition around pointers, node traversal, and memory layout.',
        'Understanding how allocation and release operations alter free-block lists.',
      ],
    },
  },
  {
    id: 'hotel-management-system',
    slug: 'hotel-management-system',
    index: '05',
    title: 'Hotel Management System',
    shortTitle: 'Hotel Management',
    category: 'Database & Desktop',
    featured: false,
    technologies: ['C++/CLI', 'Windows Forms', 'OOP'],
    summary:
      'Desktop hotel administration system built with C++/CLI and Windows Forms supporting customer registration, room reservations, check-in/check-out processing, and billing.',
    accentColor: 'var(--muted-sage)',
    surfaceColor: 'var(--tint-mint)',
    visualKind: 'hotel-winforms',
    caseStudy: {
      overview:
        'An interactive Windows Forms desktop administration application built in C++/CLI to coordinate front-desk hospitality workflows from registration through billing.',
      objective:
        'Bring customer intake, room availability, check-in/check-out transitions, and invoice calculation together inside a clear graphical interface.',
      problem:
        'Front-desk workflows involve sequential state changes across guests and rooms that can become error-prone when handled manually.',
      technicalApproach:
        'Combined object-oriented C++/CLI logic with Windows Forms graphical controls to handle reservations, occupancy status updates, and billing calculations.',
      implementationDetails: [
        'Customer registration forms capturing guest details.',
        'Room reservation tracking and availability assignment.',
        'Check-in and check-out workflow processing updating room occupancy state.',
        'Automated billing calculation presented through an interactive GUI.',
      ],
      learningOutcomes: [
        'Bridging C++/CLI business logic with event-driven Windows Forms UI.',
        'Designing clear multi-step administrative flows for non-technical operators.',
      ],
    },
  },
];

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return projects.find((project) => project.slug === slug);
}

export function getAdjacentProjects(slug: string): {prev: ProjectItem; next: ProjectItem} {
  const index = projects.findIndex((p) => p.slug === slug);
  const safeIndex = index === -1 ? 0 : index;
  const prev = projects[(safeIndex - 1 + projects.length) % projects.length];
  const next = projects[(safeIndex + 1) % projects.length];
  return {prev, next};
}
