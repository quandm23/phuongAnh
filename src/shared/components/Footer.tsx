"use client";

import { Mail, Phone, Star } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { siteConfig } from "@/config/site";

interface FooterProps {
  onNavigate: (view: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="mt-16 border-t border-border/70 bg-card/72 backdrop-blur">
      <div className="mx-auto max-w-[1480px] px-6 py-12 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md shadow-primary/15">
                <Star className="h-4 w-4 fill-secondary text-secondary" />
              </div>
              <div>
                <span className="block text-sm font-black tracking-tight text-foreground">
                  YOU BELONG
                </span>
                <span className="block text-[10px] font-extrabold uppercase tracking-[0.18em] text-primary">
                  Tinh Hoa Map
                </span>
              </div>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              Nền tảng cộng đồng dành cho học giả FPT Digital Talent Scholarship, kết nối hồ sơ,
              bản đồ, sự kiện và hoạt động dài hạn của hệ sinh thái YOU BELONG.
            </p>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-foreground">
              Điều hướng
            </h4>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              {[
                { id: "landing", label: "Trang chủ" },
                { id: "map", label: "Tinh Hoa Map" },
                { id: "events", label: "Sự kiện" },
                { id: "time-capsule", label: "Time Capsule" },
                { id: "podcasts", label: "YOU RADIO" },
              ].map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className="cursor-pointer text-left transition-colors hover:text-primary"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-foreground">
              Hỗ trợ
            </h4>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate("about")}
                  className="cursor-pointer text-left transition-colors hover:text-primary"
                >
                  Về chúng tôi
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate("contact")}
                  className="cursor-pointer text-left transition-colors hover:text-primary"
                >
                  Kênh hỗ trợ
                </button>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-primary" />
                <span>{siteConfig.contact.email}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-primary" />
                <span>{siteConfig.contact.phone}</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-foreground">
              Bản quyền
            </h4>
            <p className="text-sm leading-relaxed text-muted-foreground">
              © 2026 YOU BELONG - Tinh Hoa Map. Nền tảng cộng đồng học giả được phát triển cho
              hệ sinh thái FPT Digital Talent Scholarship.
            </p>
          </div>
        </div>

        <Separator className="my-8" />

        <p className="text-center text-xs text-muted-foreground">
          Thiết kế dành cho cộng đồng học giả Tinh Hoa Map
        </p>
      </div>
    </footer>
  );
}
