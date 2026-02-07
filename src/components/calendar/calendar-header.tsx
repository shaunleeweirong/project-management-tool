'use client';

import { format } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GoogleSyncButton } from './google-sync-button';

interface GoogleSyncProps {
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  onSync: () => void;
}

interface CalendarHeaderProps {
  currentDate: Date;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onToday: () => void;
  googleSync?: GoogleSyncProps;
}

export function CalendarHeader({
  currentDate,
  onPrevMonth,
  onNextMonth,
  onToday,
  googleSync,
}: CalendarHeaderProps) {
  return (
    <div className="flex items-center justify-between pb-4">
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-semibold">
          {format(currentDate, 'MMMM yyyy')}
        </h2>
        {googleSync?.error && (
          <span className="text-destructive text-xs">
            {googleSync.error}
          </span>
        )}
      </div>
      <div className="flex items-center gap-1">
        {googleSync && (
          <GoogleSyncButton
            isAuthenticated={googleSync.isAuthenticated}
            isLoading={googleSync.isLoading}
            onSync={googleSync.onSync}
          />
        )}
        <Button variant="outline" size="sm" onClick={onToday}>
          Today
        </Button>
        <Button variant="ghost" size="icon-sm" onClick={onPrevMonth}>
          <ChevronLeft className="size-4" />
        </Button>
        <Button variant="ghost" size="icon-sm" onClick={onNextMonth}>
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
