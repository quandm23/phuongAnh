'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { registrationSchema, type RegistrationFormValues } from '@/lib/journey/registrationSchema';
import { journeyVi } from '@/locales/journey.vi';

import { Tabs } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { FileUploadField } from './FileUploadField';

export function RegistrationForm() {
  const router = useRouter();
  const [activeTab, setActiveTab] = React.useState('personal');
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const {
    register,
    handleSubmit,
    trigger,
    setValue,
    watch,
    formState: { errors, isValid },
  } = useForm<RegistrationFormValues>({
    // @ts-ignore: zodResolver type mismatch with coerce
    resolver: zodResolver(registrationSchema),
    mode: 'onChange',
    defaultValues: {
      fullName: '',
      dob: '',
      email: '',
      phone: '',
      address: '',
      highSchool: '',
      gpa: 0,
      // @ts-ignore
      termsAccepted: false,
    },
  });

  // Autosave Draft
  React.useEffect(() => {
    const subscription = watch((value) => {
      // Debounce logic đơn giản
      const handler = setTimeout(() => {
        console.log('Autosaving draft...', value);
        // Ở đây sẽ gọi api PATCH /api/journey/registration/draft
      }, 2000);
      return () => clearTimeout(handler);
    });
    return () => subscription.unsubscribe();
  }, [watch]);

  const onSubmit = async (data: any) => {
    setIsSubmitting(true);
    // Giả lập gọi API
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Lưu trạng thái vào localStorage hoặc gửi API để update mock
    // Cập nhật journeyMap (ở đây mock cứng nên ta đẩy về home để demo)
    alert('Nộp hồ sơ thành công!');
    router.push('/');
  };

  const handleNextTab = async (current: string, next: string) => {
    // Validate fields của tab hiện tại trước khi next
    let fieldsToValidate: (keyof RegistrationFormValues)[] = [];
    if (current === 'personal') {
      fieldsToValidate = ['fullName', 'dob', 'email', 'phone', 'address'];
    } else if (current === 'education') {
      fieldsToValidate = ['highSchool', 'gpa'];
    }
    
    const isStepValid = await trigger(fieldsToValidate);
    if (isStepValid) setActiveTab(next);
  };

  // Các Tabs content
  const PersonalTab = (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="fullName">{journeyVi.registration.fullName}</Label>
          <Input id="fullName" {...register('fullName')} placeholder="Nguyễn Văn A" />
          {errors.fullName && <p className="text-xs text-red-500">{errors.fullName.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="dob">{journeyVi.registration.dob}</Label>
          <Input id="dob" type="date" {...register('dob')} />
          {errors.dob && <p className="text-xs text-red-500">{errors.dob.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">{journeyVi.registration.email}</Label>
          <Input id="email" type="email" {...register('email')} placeholder="email@example.com" />
          {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">{journeyVi.registration.phone}</Label>
          <Input id="phone" {...register('phone')} placeholder="0901234567" />
          {errors.phone && <p className="text-xs text-red-500">{errors.phone.message}</p>}
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="address">{journeyVi.registration.address}</Label>
        <Input id="address" {...register('address')} placeholder="Số nhà, đường, quận/huyện, tỉnh/thành phố" />
        {errors.address && <p className="text-xs text-red-500">{errors.address.message}</p>}
      </div>
      <div className="pt-4 flex justify-end">
        <Button type="button" onClick={() => handleNextTab('personal', 'education')}>
          {journeyVi.common.next}
        </Button>
      </div>
    </div>
  );

  const EducationTab = (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="highSchool">{journeyVi.registration.highSchool}</Label>
          <Input id="highSchool" {...register('highSchool')} placeholder="THPT Chuyên..." />
          {errors.highSchool && <p className="text-xs text-red-500">{errors.highSchool.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="gpa">{journeyVi.registration.gpa}</Label>
          <Input id="gpa" type="number" step="0.1" {...register('gpa')} placeholder="8.5" />
          {errors.gpa && <p className="text-xs text-red-500">{errors.gpa.message}</p>}
        </div>
      </div>
      
      <div className="pt-2">
        <FileUploadField 
          label={journeyVi.registration.uploadTranscript} 
        />
      </div>

      <div className="pt-4 flex justify-between">
        <Button type="button" variant="outline" onClick={() => setActiveTab('personal')}>
          {journeyVi.common.previous}
        </Button>
        <Button type="button" onClick={() => handleNextTab('education', 'confirm')}>
          {journeyVi.common.next}
        </Button>
      </div>
    </div>
  );

  const ConfirmTab = (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 text-sm text-primary">
        <p>Vui lòng kiểm tra kỹ các thông tin đã điền ở các bước trước.</p>
      </div>
      
      <div className="flex items-start space-x-3">
        <input 
          type="checkbox" 
          id="terms" 
          className="mt-1 w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
          {...register('termsAccepted')}
        />
        <div className="space-y-1">
          <Label htmlFor="terms" className="text-sm font-medium leading-none">
            {journeyVi.registration.termsCheck}
          </Label>
          {errors.termsAccepted && <p className="text-xs text-red-500">{errors.termsAccepted.message}</p>}
        </div>
      </div>

      <div className="pt-4 flex justify-between items-center border-t border-slate-100">
        <Button type="button" variant="ghost" className="text-slate-500">
          {journeyVi.registration.saveDraftBtn}
        </Button>
        <div className="space-x-3">
          <Button type="button" variant="outline" onClick={() => setActiveTab('education')}>
            {journeyVi.common.previous}
          </Button>
          <Button type="submit" disabled={!isValid || isSubmitting}>
            {isSubmitting ? journeyVi.common.loading : journeyVi.registration.submitBtn}
          </Button>
        </div>
      </div>
    </div>
  );

  const tabsConfig = [
    { id: 'personal', label: journeyVi.registration.personalInfo, content: PersonalTab },
    { id: 'education', label: journeyVi.registration.education, content: EducationTab },
    { id: 'confirm', label: journeyVi.registration.confirmation, content: ConfirmTab },
  ];

  return (
    <Card className="w-full overflow-hidden shadow-2xl border-white/40 bg-white/70 backdrop-blur-xl">
      <CardContent className="p-6 sm:p-8">
        <form onSubmit={handleSubmit(onSubmit)}>
          <Tabs 
            tabs={tabsConfig} 
            activeTabOverride={activeTab} 
            onTabChange={setActiveTab} 
          />
        </form>
      </CardContent>
    </Card>
  );
}
