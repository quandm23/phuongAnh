export type StageStatus = 'locked' | 'active' | 'completed';

export interface JourneyStage {
  id: string;
  title: string;
  description: string;
  status: StageStatus;
  progressPercent: number;
  href: string;
  deadline?: string;
}

export interface JourneyProgram {
  programId: string;
  name: string;
  startDate: string;
  endDate: string;
  stages: JourneyStage[];
}
