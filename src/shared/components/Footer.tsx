"use client";

import { Mail, MapPin, Phone, Sparkles, Star } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { siteConfig } from "@/config/site";

interface FooterProps {
  onNavigate: (view: string) => void;
}

const FOOTER_LINKS = [
  { id: "landing", label: "Trang ch?" },
  { id: "map", label: "Tinh Hoa Map" },
  { id: "events", label: "S? ki?n" },
  { id: "podcasts", label: "YOU RADIO" },
  { id: "gallery", label: "Thu vi?n" },
];

const SUPPORT_LINKS = [
  { id: "about", label: "V? chúng tôi" },
  { id: "contact", label: "Liên h?" },
];

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="mt-16 border-t border-border bg-card/90 backdrop-blur">
      <div className="mx-auto max-w-[1480px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-4xl border border-border bg-card p-6 shadow-card md:p-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_0.8fr_0.8fr_1fr]">
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-border bg-primary-soft text-primary shadow-xs">
                  <Star className="h-5 w-5 fill-current" aria-hidden="true" />
                </div>
                <div>
                  <span className="block text-body font-bold tracking-title text-foreground">
                    YOU BELONG
                  </span>
                  <span className="mt-1 block text-caption font-bold uppercase tracking-eyebrow text-primary">
                    Tinh Hoa Map
                  </span>
                </div>
              </div>
              <p className="max-w-md text-body-sm leading-7 text-muted-foreground">
                N?n t?ng c?ng d?ng dành cho h?c gi? FPT Digital Talent Scholarship, noi m?i b?n có th? t?o h? so, d?t d?u ?n trên b?n d? Vi?t Nam và ti?p t?c k?t n?i sau s? ki?n.
              </p>
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary-soft px-4 py-2 text-caption font-bold text-primary">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                M?t c?ng d?ng sáng, tr? và luôn m?.
              </div>
            </div>

            <div>
              <h4 className="mb-4 text-body-sm font-bold text-foreground">
                Ði?u hu?ng
              </h4>
              <ul className="space-y-2.5 text-body-sm text-muted-foreground">
                {FOOTER_LINKS.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onNavigate(item.id)}
                      className="cursor-pointer rounded-lg text-left transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/35"
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="mb-4 text-body-sm font-bold text-foreground">
                H? tr?
              </h4>
              <ul className="space-y-2.5 text-body-sm text-muted-foreground">
                {SUPPORT_LINKS.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onNavigate(item.id)}
                      className="cursor-pointer rounded-lg text-left transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/35"
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="mb-4 text-body-sm font-bold text-foreground">
                K?t n?i
              </h4>
              <ul className="space-y-3 text-body-sm text-muted-foreground">
                <li className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-primary-soft text-primary">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>{siteConfig.contact.email}</span>
                </li>
                <li className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-primary-soft text-primary">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>{siteConfig.contact.phone}</span>
                </li>
                <li className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-primary-soft text-primary">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>FPT University, Hà N?i</span>
                </li>
              </ul>
            </div>
          </div>

          <Separator className="my-8 bg-primary-soft" />

          <div className="flex flex-col gap-3 text-caption text-muted-foreground md:flex-row md:items-center md:justify-between">
            <p>© 2026 YOU BELONG - Tinh Hoa Map. All rights reserved.</p>
            <p>Thi?t k? dành cho c?ng d?ng h?c gi? Tinh Hoa Map.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
