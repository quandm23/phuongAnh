import { z } from 'zod';
import { journeyVi } from '@/locales/journey.vi';

export const registrationSchema = z.object({
  fullName: z.string().min(2, { message: 'Họ tên phải có ít nhất 2 ký tự' }),
  dob: z.string().min(1, { message: 'Vui lòng chọn ngày sinh' }),
  email: z.string().email({ message: 'Email không hợp lệ' }),
  phone: z.string().min(10, { message: 'Số điện thoại không hợp lệ' }),
  address: z.string().min(5, { message: 'Địa chỉ quá ngắn' }),
  highSchool: z.string().min(2, { message: 'Vui lòng nhập tên trường THPT' }),
  gpa: z.coerce.number().min(0).max(10, { message: 'GPA phải từ 0 đến 10' }),
  termsAccepted: z.boolean().refine((val) => val === true, {
    message: 'Bạn phải đồng ý với điều khoản',
  }),
});

export type RegistrationFormValues = z.infer<typeof registrationSchema>;
