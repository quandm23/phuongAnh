import { env } from "@/config/env";

export const siteConfig = {
  name: "YOU BELONG - Tinh Hoa Map",
  description:
    "Nền tảng cộng đồng dài hạn dành cho các học giả FPT Digital Talent Scholarship.",
  locale: "vi",
  url: env.siteUrl,
  brand: {
    primary: "#014D2D",
    primaryHover: "#0A5C36",
    background: "#FAF9F6",
    accent: "#D97706",
  },
  contact: {
    email: env.contactEmail,
    phone: env.contactPhone,
  },
} as const;
