'use client';

import { useStageGuard } from '@/hooks/useStageGuard';
import { RegistrationForm } from '@/components/journey/RegistrationForm';
import { journeyVi } from '@/locales/journey.vi';

export default function RegistrationPage() {
  const { isLoading, program } = useStageGuard('registration');

  if (isLoading) return null; // Hoặc Skeleton

  const stage = program?.stages.find(s => s.id === 'registration');
  const isCompleted = stage?.status === 'completed';

  return (
    <>
      <div className="mb-8 text-center animate-in fade-in slide-in-from-top-4 duration-700">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 mb-3 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
          {journeyVi.registration.title}
        </h1>
        <p className="text-lg text-slate-500 max-w-xl mx-auto">
          {journeyVi.registration.desc}
        </p>
      </div>

      <RegistrationForm />
    </>
  );
}
