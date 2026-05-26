import { useQuery, type UseQueryOptions } from '@tanstack/react-query';
import { listClaims, getClaim } from './services.gen';
import type { Claim, ListClaimsResponse } from './types.gen';

const CLAIM_KEYS = {
  all: ['claims'] as const,
  list: () => [...CLAIM_KEYS.all, 'list'] as const,
  detail: (id: string) => [...CLAIM_KEYS.all, 'detail', id] as const,
};

export const useClaims = (
  options?: Omit<UseQueryOptions<ListClaimsResponse>, 'queryKey' | 'queryFn'>,
) =>
  useQuery({
    queryKey: CLAIM_KEYS.list(),
    queryFn: () => listClaims(),
    ...options,
  });

export const useClaim = (
  id: string,
  options?: Omit<UseQueryOptions<Claim>, 'queryKey' | 'queryFn'>,
) =>
  useQuery({
    queryKey: CLAIM_KEYS.detail(id),
    queryFn: () => getClaim({ id }),
    enabled: !!id,
    ...options,
  });
