'use client';

import * as React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { Card, CardContent } from '@/components/ui/card';
import { journeyVi } from '@/locales/journey.vi';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export function AssessmentResultSummary() {
  const router = useRouter();
  
  const data = [
    { subject: journeyVi.assessment.radarLogic, A: 85, fullMark: 100 },
    { subject: journeyVi.assessment.radarTech, A: 90, fullMark: 100 },
    { subject: journeyVi.assessment.radarProblemSolving, A: 80, fullMark: 100 },
    { subject: journeyVi.assessment.radarCreativity, A: 70, fullMark: 100 },
    { subject: journeyVi.assessment.radarSpeed, A: 95, fullMark: 100 },
  ];

  return (
    <Card className="w-full shadow-lg border-slate-200">
      <CardContent className="p-8 text-center space-y-6">
        <h2 className="text-2xl font-bold text-slate-900">
          {journeyVi.assessment.resultTitle}
        </h2>
        
        <div className="w-full h-72">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
              <Radar
                name="Score"
                dataKey="A"
                stroke="hsl(var(--primary))"
                fill="hsl(var(--primary))"
                fillOpacity={0.4}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <p className="text-slate-600 text-sm italic">
          "Bạn có tư duy logic và tốc độ xử lý tuyệt vời. Cần cải thiện một chút về sự sáng tạo trong các tình huống ngoài lề."
        </p>

        <div className="pt-4">
          <Button onClick={() => router.push('/')}>
            {journeyVi.common.backToMap}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
