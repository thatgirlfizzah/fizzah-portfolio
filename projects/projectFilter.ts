import type {ProjectItem} from './projectData';

export type ProjectFilterCategory =
  | 'All'
  | 'Selected'
  | 'Systems & Algorithms'
  | 'Database & Desktop'
  | 'Web & Interface';

export const PROJECT_FILTERS: ProjectFilterCategory[] = [
  'All',
  'Selected',
  'Systems & Algorithms',
  'Database & Desktop',
  'Web & Interface',
];

export function filterProjects(
  items: ProjectItem[],
  filter: ProjectFilterCategory,
  query = ''
): ProjectItem[] {
  const normalizedQuery = query.trim().toLowerCase();

  return items.filter((item) => {
    const matchesCategory =
      filter === 'All'
        ? true
        : filter === 'Selected'
          ? item.featured
          : item.category === filter;

    if (!matchesCategory) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const haystack = [
      item.title,
      item.category,
      item.summary,
      ...item.technologies,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}
