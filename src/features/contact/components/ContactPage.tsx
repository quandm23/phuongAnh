"use client";

import { useState } from "react";
import { m, AnimatePresence } from "motion/react";
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  CheckCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { siteConfig } from "@/config/site";
import { panelPreset } from "@/lib/motion";

interface FAQItem {
  q: string;
  a: string;
}

const FAQS: FAQItem[] = [
  {
    q: "Làm th? nào d? du?c c?p D?u xác th?c H?c gi? Tinh Hoa?",
    a: 'B?n ch? c?n dang ký tài kho?n, b? sung d?y d? thông tin cá nhân trên trang cá nhân. Sau dó, t?i tab "Xác th?c H?c gi? Tinh Hoa", t?i lên ?nh ch?p màn hình email thông báo chính th?c d?t h?c b?ng FPT Digital Talent 2026. Ban t? ch?c s? d?i soát thông tin và phê duy?t c?p d?u sao trong vòng 24 - 48 gi? làm vi?c.',
  },
  {
    q: "D?u xác th?c Tinh Hoa mang l?i nh?ng quy?n l?i d?c bi?t gì?",
    a: "H? so c?a b?n s? hi?n th? v?i bi?u tu?ng Ngôi sao vàng lung linh trên Tinh Hoa Map toàn qu?c, giúp tang d? uy tín và k?t n?i. B?n cung s? du?c uu tiên dang ký tham gia các s? ki?n d?c quy?n nhu Company Tour, Talkshow cùng Ð?i s? quán M?.",
  },
  {
    q: "Tôi không d?t h?c b?ng nhung quan tâm có th? dang ký tài kho?n không?",
    a: "Hoàn toàn du?c! B?n có th? dang ký tài kho?n v?i tu cách thành viên d? theo dõi tin t?c, s? ki?n, YOU RADIO, và thông tin h?c b?ng. Tuy nhiên, tài kho?n s? không có D?u xác th?c Tinh Hoa.",
  },
  {
    q: "Làm sao d? k?t n?i v?i các h?c gi? khác trên b?n d??",
    a: "Trên Tinh Hoa Map, b?n hãy b?m vào các di?m sáng nh?p nháy d?i di?n cho các h?c gi? ? t?ng t?nh thành d? xem h? so cá nhân và quét mã QR d? tham gia tr?c ti?p nhóm chat Messenger / Facebook kín.",
  },
];

export function ContactPage() {
  const [expandedFAQ, setExpandedFAQ] = useState<number | null>(null);
  const [formEmail, setFormEmail] = useState("");
  const [formName, setFormName] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [showToast, setShowToast] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowToast(true);
    setFormEmail("");
    setFormName("");
    setFormMessage("");
    setTimeout(() => setShowToast(false), 3000);
  };

  const toggleFAQ = (idx: number) => {
    setExpandedFAQ(expandedFAQ === idx ? null : idx);
  };

  return (
    <div
      className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8"
      id="contact_page_view"
    >
      {/* Contact Info and FAQ */}
      <div className="lg:col-span-7 space-y-8">
        <div className="space-y-3 text-left">
          <span className="bg-primary/10 text-primary font-bold px-3 py-1 rounded-full text-caption uppercase tracking-eyebrow inline-block">
            H? TR? TR?C TUY?N
          </span>
          <h1 className="text-h2 font-bold text-foreground tracking-title">
            Liên h? Ban t? ch?c
          </h1>
          <p className="text-muted-foreground text-body-sm">
            Kênh k?t n?i chính th?c gi?a ?ng viên, ph? huynh và Ban t? ch?c
            H?c b?ng Nhân tài K? nguyên s? Vi?t Nam.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              icon: MapPin,
              label: "Ð?a ch? van phòng",
              value: "Ð?i h?c FPT, Khu Công ngh? cao Hòa L?c, Th?ch Th?t, Hà N?i.",
            },
            {
              icon: Phone,
              label: "Ði?n tho?i nóng",
              value: siteConfig.contact.phone,
            },
            {
              icon: Mail,
              label: "H?p thu di?n t?",
              value: siteConfig.contact.email,
            },
            {
              icon: Clock,
              label: "Th?i gian làm vi?c",
              value: "Th? 2 - Th? 6: 08:00 - 17:00",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="bg-card rounded-2xl p-4 border border-border flex items-start gap-3.5 shadow-sm"
              >
                <div className="p-2.5 bg-primary/10 text-primary rounded-xl flex-shrink-0">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="text-caption">
                  <span className="font-bold text-foreground block mb-1">
                    {item.label}
                  </span>
                  <span className="text-muted-foreground leading-relaxed block">
                    {item.value}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* FAQs Accordion */}
        <div className="space-y-4 pt-4">
          <h3 className="text-body-lg font-bold text-foreground tracking-title flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-primary" />
            Câu h?i thu?ng g?p (FAQ)
          </h3>

          <div className="space-y-3">
            {FAQS.map((faq, idx) => {
              const isExpanded = expandedFAQ === idx;
              return (
                <div
                  key={idx}
                  className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden transition-all"
                >
                  <button
                    onClick={() => toggleFAQ(idx)}
                    className="w-full p-5 text-left flex justify-between items-center gap-4 cursor-pointer hover:bg-muted/50"
                  >
                    <span className="font-bold text-caption md:text-body-sm text-foreground">
                      {faq.q}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 text-muted-foreground/70 flex-shrink-0" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-muted-foreground/70 flex-shrink-0" />
                    )}
                  </button>

                  <AnimatePresence>
                    {isExpanded && (
                      <m.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="border-t border-border bg-muted/40"
                      >
                        <p className="p-5 text-caption text-muted-foreground leading-relaxed">
                          {faq.a}
                        </p>
                      </m.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Inquiry Form */}
      <div className="lg:col-span-5">
        <div className="bg-card rounded-4xl p-6 shadow-sm border border-border space-y-6">
          <div className="text-left space-y-1">
            <h3 className="text-h4 font-bold text-foreground tracking-title">
              Bi?u m?u góp ý & h? tr?
            </h3>
            <p className="text-muted-foreground/70 text-caption">
              Vui lòng d? l?i th?c m?c c?a b?n, BTC s? liên h? ph?n h?i s?m
              nh?t.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-body-sm font-semibold text-foreground">
                H? và tên c?a b?n
              </label>
              <Input
                type="text"
                required
                placeholder="Nguy?n Van A"
                className="text-caption"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-body-sm font-semibold text-foreground">
                Ð?a ch? Email liên h?
              </label>
              <Input
                type="email"
                required
                placeholder="name@example.com"
                className="text-caption"
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-body-sm font-semibold text-foreground">
                N?i dung câu h?i / góp ý
              </label>
              <Textarea
                rows={4}
                required
                placeholder="Hãy nh?p chi ti?t n?i dung c?n Ban t? ch?c h? tr?..."
                className="resize-none text-caption"
                value={formMessage}
                onChange={(e) => setFormMessage(e.target.value)}
              />
            </div>

            <Button
              type="submit"
              className="w-full rounded-xl text-caption"
            >
              <Send className="h-3.5 w-3.5" />
              G?i bi?u m?u liên h?
            </Button>
          </form>

          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-border" />
            <span className="flex-shrink mx-4 text-muted-foreground/60 text-caption font-bold uppercase">
              M?ng xã h?i
            </span>
            <div className="flex-grow border-t border-border" />
          </div>

          <div className="flex gap-2">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              className="flex-1 py-2.5 rounded-xl border border-border hover:bg-muted transition-colors flex items-center justify-center gap-1.5 text-caption font-semibold text-muted-foreground"
            >
              {/* Facebook brand icon */}
              <svg className="h-4 w-4 text-primary" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
              </svg>
              Fanpage FB
            </a>
            <a
              href="https://tiktok.com"
              target="_blank"
              rel="noreferrer"
              className="flex-1 py-2.5 rounded-xl border border-border hover:bg-muted transition-colors flex items-center justify-center gap-1.5 text-caption font-semibold text-muted-foreground"
            >
              <span className="font-bold text-foreground">TikTok</span>
              Official
            </a>
          </div>
        </div>
      </div>

      {/* Success Toast */}
      <AnimatePresence>
        {showToast && (
          <m.div
            {...panelPreset}
            className="fixed bottom-6 right-6 z-50 flex max-w-sm items-center gap-3 rounded-2xl border border-foreground/20 bg-foreground px-6 py-4 text-primary-foreground shadow-card"
          >
            <CheckCircle className="h-6 w-6 text-primary flex-shrink-0" />
            <div>
              <h5 className="font-bold text-body-sm">G?i thành công!</h5>
              <p className="text-caption text-muted-foreground/70 mt-0.5">
                Chúng tôi dã ti?p nh?n ý ki?n c?a b?n và s? ph?n h?i nhanh
                nh?t có th?.
              </p>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
