import { NextResponse } from 'next/server';
import { mockJourneyProgram } from '@/mocks/journey.mock';

export async function GET() {
  // TODO: thay bằng query thực tế từ DB/service tuyển sinh
  return NextResponse.json(mockJourneyProgram);
}
