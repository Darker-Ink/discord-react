import { pluralize } from '@/shared/lib/pluralize';

export const describeInterested = (count: number) => `${pluralize(count, 'person is', 'people are')} interested`;
