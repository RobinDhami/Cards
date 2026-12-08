import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '../../lib/api'
import type { PublicStudent } from './types'

export async function fetchPublicStudent(studentId: number) {
  const payload = await apiFetch<{ profile: PublicStudent }>(`/api/students/${studentId}/`)
  return payload.profile
}

export function usePublicStudent(studentId: number) {
  return useQuery({
    queryKey: ['public-student', studentId],
    queryFn: () => fetchPublicStudent(studentId),
    enabled: studentId > 0,
    staleTime: 30_000,
  })
}
