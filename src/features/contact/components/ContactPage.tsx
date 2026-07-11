"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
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
import { siteConfig } from "@/config/site";

interface FAQItem {
  q: string;
  a: string;
}

const FAQS: FAQItem[] = [
  {
    q: "Làm thế nào để được cấp Dấu xác thực Tinh Hoa Scholar?",
    a: 'Bạn chỉ cần đăng ký tài khoản, bổ sung đầy đủ thông tin cá nhân trên trang cá nhân. Sau đó, tại tab "Xác thực Tinh Hoa Scholar", tải lên ảnh chụp màn hình email thông báo chính thức đạt học bổng FPT Digital Talent 2026. Ban tổ chức sẽ đối soát thông tin và phê duyệt cấp dấu sao trong vòng 24 - 48 giờ làm việc.',
  },
  {
    q: "Dấu xác thực Tinh Hoa mang lại những quyền lợi đặc biệt gì?",
    a: "Hồ sơ của bạn sẽ hiển thị với biểu tượng Ngôi sao vàng lung linh trên Tinh Hoa Map toàn quốc, giúp tăng độ uy tín và kết nối. Bạn cũng sẽ được ưu tiên đăng ký tham gia các sự kiện độc quyền như Company Tour, Talkshow cùng Đại sứ quán Mỹ.",
  },
  {
    q: "Tôi không đạt học bổng nhưng quan tâm có thể đăng ký tài khoản không?",
    a: "Hoàn toàn được! Bạn có thể đăng ký tài khoản với tư cách thành viên để theo dõi tin tức, sự kiện, YOU RADIO, và thông tin học bổng. Tuy nhiên, tài khoản sẽ không có Dấu xác thực Tinh Hoa.",
  },
  {
    q: "Làm sao để kết nối với các bạn Scholar khác trên bản đồ?",
    a: "Trên Tinh Hoa Map, bạn hãy bấm vào các điểm sáng nhấp nháy đại diện cho các Scholar ở từng tỉnh thành để xem hồ sơ cá nhân và quét mã QR Code để tham gia trực tiếp nhóm chat Messenger / Facebook kín.",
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
      className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-12"
      id="contact_page_view"
    >
      {/* Contact Info and FAQ */}
      <div className="lg:col-span-7 space-y-10">
        <div className="space-y-3 text-left">
          <span className="bg-[#014D2D]/10 text-[#014D2D] font-bold px-3 py-1 rounded-full text-xs uppercase tracking-wider inline-block">
            HỖ TRỢ TRỰC TUYẾN
          </span>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
            Liên hệ Ban tổ chức
          </h1>
          <p className="text-gray-500 text-sm">
            Kênh kết nối chính thức giữa ứng viên, phụ huynh và Ban tổ chức
            Học bổng Nhân tài Kỷ nguyên số Việt Nam.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              icon: MapPin,
              label: "Địa chỉ văn phòng",
              value: "Đại học FPT, Khu Công nghệ cao Hòa Lạc, Thạch Thất, Hà Nội.",
            },
            {
              icon: Phone,
              label: "Điện thoại nóng",
              value: siteConfig.contact.phone,
            },
            {
              icon: Mail,
              label: "Hộp thư điện tử",
              value: siteConfig.contact.email,
            },
            {
              icon: Clock,
              label: "Thời gian làm việc",
              value: "Thứ 2 - Thứ 6: 08:00 - 17:00",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="bg-white rounded-2xl p-4 border border-gray-100 flex items-start gap-3.5 shadow-sm"
              >
                <div className="p-2.5 bg-[#014D2D]/10 text-[#014D2D] rounded-xl flex-shrink-0">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="text-xs">
                  <span className="font-bold text-gray-900 block mb-1">
                    {item.label}
                  </span>
                  <span className="text-gray-500 leading-relaxed block">
                    {item.value}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* FAQs Accordion */}
        <div className="space-y-4 pt-4">
          <h3 className="text-lg font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-emerald-600" />
            Câu hỏi thường gặp (FAQ)
          </h3>

          <div className="space-y-3">
            {FAQS.map((faq, idx) => {
              const isExpanded = expandedFAQ === idx;
              return (
                <div
                  key={idx}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden transition-all"
                >
                  <button
                    onClick={() => toggleFAQ(idx)}
                    className="w-full p-5 text-left flex justify-between items-center gap-4 cursor-pointer hover:bg-slate-50/50"
                  >
                    <span className="font-bold text-xs md:text-sm text-gray-800">
                      {faq.q}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 text-gray-400 flex-shrink-0" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-gray-400 flex-shrink-0" />
                    )}
                  </button>

                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="border-t border-gray-50 bg-slate-50/40"
                      >
                        <p className="p-5 text-xs text-gray-500 leading-relaxed">
                          {faq.a}
                        </p>
                      </motion.div>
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
        <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100 space-y-6">
          <div className="text-left space-y-1">
            <h3 className="text-xl font-bold text-gray-900 tracking-tight">
              Biểu mẫu góp ý & hỗ trợ
            </h3>
            <p className="text-gray-400 text-xs">
              Vui lòng để lại thắc mắc của bạn, BTC sẽ liên hệ phản hồi sớm
              nhất.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Họ và tên của bạn
              </label>
              <input
                type="text"
                required
                placeholder="Nguyễn Văn A"
                className="w-full p-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#014D2D]"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Địa chỉ Email liên hệ
              </label>
              <input
                type="email"
                required
                placeholder="name@example.com"
                className="w-full p-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#014D2D]"
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Nội dung câu hỏi / góp ý
              </label>
              <textarea
                rows={4}
                required
                placeholder="Hãy nhập chi tiết nội dung cần Ban tổ chức hỗ trợ..."
                className="w-full p-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#014D2D] resize-none"
                value={formMessage}
                onChange={(e) => setFormMessage(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl text-xs font-bold text-white bg-[#014D2D] hover:bg-[#0A5C36] transition-colors flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              Gửi biểu mẫu liên hệ
            </button>
          </form>

          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-gray-100" />
            <span className="flex-shrink mx-4 text-gray-300 text-xs font-bold uppercase">
              Mạng xã hội
            </span>
            <div className="flex-grow border-t border-gray-100" />
          </div>

          <div className="flex gap-2">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              className="flex-1 py-2.5 rounded-xl border border-gray-100 hover:bg-slate-50 transition-colors flex items-center justify-center gap-1.5 text-xs font-semibold text-gray-600"
            >
              {/* Facebook brand icon */}
              <svg className="h-4 w-4 text-blue-600" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
              </svg>
              Fanpage FB
            </a>
            <a
              href="https://tiktok.com"
              target="_blank"
              rel="noreferrer"
              className="flex-1 py-2.5 rounded-xl border border-gray-100 hover:bg-slate-50 transition-colors flex items-center justify-center gap-1.5 text-xs font-semibold text-gray-600"
            >
              <span className="font-bold text-slate-800">TikTok</span>
              Official
            </a>
          </div>
        </div>
      </div>

      {/* Success Toast */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-6 right-6 bg-slate-900 text-white rounded-2xl px-6 py-4 flex items-center gap-3 shadow-xl border border-slate-800 z-50 max-w-sm"
          >
            <CheckCircle className="h-6 w-6 text-emerald-400 flex-shrink-0" />
            <div>
              <h5 className="font-bold text-sm">Gửi thành công!</h5>
              <p className="text-xs text-slate-400 mt-0.5">
                Chúng tôi đã tiếp nhận ý kiến của bạn và sẽ phản hồi nhanh
                nhất có thể.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
