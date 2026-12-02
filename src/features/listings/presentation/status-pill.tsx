import { Highlight, type HighlightTone } from '@/shared/presentation/components/highlight';

import type { ListingStatus } from '../domain/catalog';
import { STATUS_LABELS } from './labels';

const STATUS_TONES: Record<ListingStatus, HighlightTone> = {
  active: 'green',
  paused: 'grey',
  sold: 'dark',
};

export function StatusPill({ status }: { status: ListingStatus }) {
  return (
    <Highlight tone={STATUS_TONES[status]} variant="label">
      {STATUS_LABELS[status]}
    </Highlight>
  );
}
