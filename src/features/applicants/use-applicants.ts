import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getApplicants, updateApplicantStatus, type ListParams } from '../../api/applicants'
import type { Applicant, ApplicantStatus, PageResult } from '../../types'

function stableApplicantKey(params: ListParams) {
  return ['applicants', 'list', JSON.stringify(params)] as const
}
export function useApplicants(params: ListParams) {
  return useQuery({
    queryKey: stableApplicantKey(params),
    queryFn: () => getApplicants(params),
    staleTime: 30_000,
  })
}
export function useUpdateStatus() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: ApplicantStatus }) =>
      updateApplicantStatus(id, status),
    onMutate: async ({ id, status }) => {
      await client.cancelQueries({ queryKey: ['applicants', 'list'] })
      const snapshots = client.getQueriesData<PageResult<Applicant>>({
        queryKey: ['applicants', 'list'],
      })
      snapshots.forEach(([key, value]) => {
        if (value) {
          client.setQueryData<PageResult<Applicant>>(key, {
            ...value,
            items: value.items.map((applicant) =>
              applicant.id === id ? { ...applicant, status } : applicant,
            ),
          })
        }
      })
      return { snapshots }
    },
    onError: (_error, _vars, context) => {
      context?.snapshots.forEach(([key, value]) => client.setQueryData(key, value))
    },
    onSettled: () => {
      client.invalidateQueries({ queryKey: ['applicants', 'list'], exact: false })
    },
  })
}
