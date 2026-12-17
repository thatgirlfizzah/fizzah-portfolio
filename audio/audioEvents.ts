export type AudioEventName =
  | 'hover-soft'
  | 'hover-specimen'
  | 'ui-tick'
  | 'ui-toggle'
  | 'nav-open'
  | 'nav-close'
  | 'filter-select'
  | 'project-open'
  | 'project-close'
  | 'document-open'
  | 'document-close'
  | 'observatory-skill'
  | 'observatory-domain'
  | 'chapter-enter'
  | 'wordmark-return'
  | 'entrance-click';

export interface AudioEventPayload {
  skillIndex?: number;
  chapterIndex?: number;
  isDark?: boolean;
}
