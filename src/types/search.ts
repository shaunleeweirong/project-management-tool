export interface SearchResult {
  id: string;
  pageId: string;
  title: string;
  type: import('./workspace').PageType;
  icon: string;
  excerpt: string;
}
