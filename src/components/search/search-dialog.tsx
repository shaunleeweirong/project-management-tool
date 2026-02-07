'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUIStore } from '@/stores/ui-store';
import { useSearchStore } from '@/stores/search-store';
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from '@/components/ui/command';
import { Badge } from '@/components/ui/badge';

export function SearchDialog() {
  const router = useRouter();
  const open = useUIStore((s) => s.searchOpen);
  const setSearchOpen = useUIStore((s) => s.setSearchOpen);
  const { query, results, search } = useSearchStore();

  useEffect(() => {
    if (!open) {
      useSearchStore.getState().setQuery('');
      useSearchStore.getState().search('');
    }
  }, [open]);

  const handleSelect = (pageId: string) => {
    setSearchOpen(false);
    router.push(`/workspace/${pageId}`);
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={setSearchOpen}
      title="Search"
      description="Search for pages in your workspace"
      showCloseButton={false}
      shouldFilter={false}
    >
      <CommandInput
        value={query}
        onValueChange={(v) => search(v)}
        placeholder="Search pages..."
      />
      <CommandList>
        {query && results.length === 0 && (
          <CommandEmpty>No results found.</CommandEmpty>
        )}
        {results.length > 0 && (
          <CommandGroup heading="Pages">
            {results.map((result) => (
              <CommandItem
                key={result.id}
                value={result.id}
                onSelect={() => handleSelect(result.pageId)}
                className="items-start"
              >
                <span className="text-base mt-0.5">{result.icon}</span>
                <div className="flex-1 min-w-0">
                  <span>{result.title}</span>
                  {result.excerpt && (
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {result.excerpt}
                    </p>
                  )}
                </div>
                <Badge variant="secondary" className="text-xs capitalize mt-0.5">
                  {result.type}
                </Badge>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {!query && (
          <div className="px-4 py-6 text-center text-sm text-muted-foreground">
            Type to search pages...
          </div>
        )}
      </CommandList>
    </CommandDialog>
  );
}
