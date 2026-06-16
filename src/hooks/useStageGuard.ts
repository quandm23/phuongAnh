import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useJourneyProgress } from './useJourneyProgress';

export function useStageGuard(stageId: string) {
  const router = useRouter();
  const { program, isLoading } = useJourneyProgress();

  useEffect(() => {
    if (!isLoading && program) {
      const stage = program.stages.find((s) => s.id === stageId);
      if (!stage || stage.status === 'locked') {
        // Có thể thêm toast thông báo ở đây
        router.push('/');
      }
    }
  }, [program, isLoading, stageId, router]);

  return { isLoading, program };
}
