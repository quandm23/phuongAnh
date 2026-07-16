import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Tài khoản | YOU BELONG",
    template: "%s | YOU BELONG",
  },
  description: "Đăng nhập, xác minh email và khôi phục tài khoản YOU BELONG.",
};

export default function AuthLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
