'use client';

import * as React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Calendar, Building } from 'lucide-react';
import { journeyVi } from '@/locales/journey.vi';
import { JourneyProgram } from '@/types/journey';

export function ProgramInfoCard({ program }: { program?: JourneyProgram }) {
  if (!program) return null;

  return (
    <Card className="shadow-md border-slate-200">
      <CardContent className="p-6">
        <h2 className="text-xl font-bold text-slate-900 mb-2">{program.name}</h2>
        <div className="space-y-3 mt-4">
          <div className="flex items-center text-sm text-slate-600">
            <Building className="w-4 h-4 mr-2 text-slate-400" />
            <span>FPT Education</span>
          </div>
          <div className="flex items-center text-sm text-slate-600">
            <Calendar className="w-4 h-4 mr-2 text-slate-400" />
            <span>
              {new Date(program.startDate).toLocaleDateString('vi-VN')} -{' '}
              {new Date(program.endDate).toLocaleDateString('vi-VN')}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
