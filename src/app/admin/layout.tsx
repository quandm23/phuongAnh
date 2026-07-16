import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Quản trị | YOU BELONG",
    template: "%s | Quản trị YOU BELONG",
  },
  description: "Không gian quản trị nền tảng YOU BELONG - Tinh Hoa Map.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
