import { create } from 'zustand';
import { SearchResult } from '@/types/search';
import { usePageStore } from './page-store';
import { extractPageContent, buildExcerpt } from '@/lib/search-utils';

interface SearchState {
  query: string;
  results: SearchResult[];

  setQuery: (query: string) => void;
  search: (query: string) => void;
}

export const useSearchStore = create<SearchState>()((set) => ({
  query: '',
  results: [],

  setQuery: (query) => set({ query }),

  search: (query) => {
    if (!query.trim()) {
      set({ query, results: [] });
      return;
    }

    const pages = usePageStore.getState().pages;
    const q = query.toLowerCase();
    const titleMatches: SearchResult[] = [];
    const contentMatches: SearchResult[] = [];

    Object.values(pages).forEach((page) => {
      const titleMatch = page.title.toLowerCase().includes(q);
      const content = extractPageContent(page);
      const contentMatch = content.toLowerCase().includes(q);

      if (titleMatch) {
        const excerpt = contentMatch
          ? buildExcerpt(content, query)
          : `${page.type} page`;
        titleMatches.push({
          id: page.id,
          pageId: page.id,
          title: page.title,
          type: page.type,
          icon: page.icon,
          excerpt,
        });
      } else if (contentMatch) {
        contentMatches.push({
          id: page.id,
          pageId: page.id,
          title: page.title,
          type: page.type,
          icon: page.icon,
          excerpt: buildExcerpt(content, query),
        });
      }
    });

    set({ query, results: [...titleMatches, ...contentMatches] });
  },
}));
