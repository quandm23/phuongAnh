import { env } from "@/config/env";

export const siteConfig = {
  name: "YOU BELONG - Tinh Hoa Map",
  description:
    "Nền tảng cộng đồng dài hạn dành cho các học giả FPT Digital Talent Scholarship.",
  locale: "vi",
  url: env.siteUrl,
  brand: {
    primary: "hsl(var(--primary))",
    primaryHover: "hsl(var(--primary-hover))",
    background: "hsl(var(--background))",
    accent: "hsl(var(--accent))",
  },
  contact: {
    email: env.contactEmail,
    phone: env.contactPhone,
  },
} as const;
