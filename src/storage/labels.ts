import type { Phase } from './repository';

export const PHASE_LABEL: Record<Phase, string> = {
  as_found: 'Come trovato',
  as_left: 'Come lasciato',
};

const DATE = new Intl.DateTimeFormat('it-IT', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatDateTime(iso: string): string {
  return DATE.format(new Date(iso));
}
