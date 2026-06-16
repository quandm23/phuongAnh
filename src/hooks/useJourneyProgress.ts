import useSWR from 'swr';
import { JourneyProgram } from '@/types/journey';

const fetcher = (url: string) =>
  fetch(url).then((res) => {
    if (!res.ok) throw new Error('Failed to fetch journey progress');
    return res.json() as Promise<JourneyProgram>;
  });

export function useJourneyProgress() {
  const { data, error, isLoading } = useSWR<JourneyProgram>(
    '/api/journey/progress',
    fetcher,
    {
      revalidateOnFocus: false,
      revalidateIfStale: false,
      refreshInterval: 0,
    }
  );

  return {
    program: data,
    isLoading,
    error,
  };
}
