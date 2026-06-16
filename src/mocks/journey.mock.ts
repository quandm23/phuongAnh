import { JourneyProgram } from '../types/journey';

export const mockJourneyProgram: JourneyProgram = {
  programId: 'youll-belong-2026',
  name: "YOU'LL BELONG",
  startDate: '2026-05-15',
  endDate: '2026-07-15',
  stages: [
    {
      id: 'registration',
      title: 'Đăng ký hồ sơ',
      description: 'Hoàn thành thông tin cá nhân và nộp hồ sơ đăng ký học bổng.',
      status: 'completed',
      progressPercent: 100,
      href: '/journey/registration',
    },
    {
      id: 'ai-assessment',
      title: 'Thử thách AI',
      description: 'Bài test năng lực tư duy & công nghệ do AI chấm điểm.',
      status: 'active',
      deadline: '2026-06-20T23:59:00+07:00',
      progressPercent: 40,
      href: '/journey/assessment',
    },
    {
      id: 'interview',
      title: 'Phỏng vấn',
      description: 'Phỏng vấn trực tiếp/online với hội đồng tuyển sinh.',
      status: 'locked',
      progressPercent: 0,
      href: '/journey/interview',
    },
    {
      id: 'result',
      title: 'Kết quả & Học bổng',
      description: 'Công bố kết quả và mức học bổng đạt được.',
      status: 'locked',
      progressPercent: 0,
      href: '/journey/result',
    },
  ],
};
