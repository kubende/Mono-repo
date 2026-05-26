import { useQuery, type UseQueryOptions } from '@tanstack/react-query';
import { listPolicies, getPolicy } from './services.gen';
import type { ListPoliciesResponse, Policy } from './types.gen';

const POLICY_KEYS = {
  all: ['policy'] as const,
  list: () => [...POLICY_KEYS.all, 'list'] as const,
  detail: (id: string) => [...POLICY_KEYS.all, 'detail', id] as const,
};

export const usePolicies = (
  options?: Omit<UseQueryOptions<ListPoliciesResponse>, 'queryKey' | 'queryFn'>,
) =>
  useQuery({
    queryKey: POLICY_KEYS.list(),
    queryFn: () => listPolicies(),
    ...options,
  });

export const usePolicy = (
  id: string,
  options?: Omit<UseQueryOptions<Policy>, 'queryKey' | 'queryFn'>,
) =>
  useQuery({
    queryKey: POLICY_KEYS.detail(id),
    queryFn: () => getPolicy({ id }),
    enabled: !!id,
    ...options,
  });
