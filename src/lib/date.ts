import { format, formatDistanceToNow } from 'date-fns';

export const formatDate = (date: string | Date) => format(new Date(date), 'MMM d, yyyy');
export const formatRelative = (date: string | Date) => formatDistanceToNow(new Date(date), { addSuffix: true });
export const formatTime = (date: string | Date) => format(new Date(date), 'h:mm a');
export const toISODate = (date: Date) => format(date, 'yyyy-MM-dd');
