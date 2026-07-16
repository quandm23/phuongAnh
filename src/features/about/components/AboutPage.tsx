"use client";

import {
  GraduationCap,
  Building2,
  Eye,
  Target,
} from "lucide-react";
import { AppImage } from "@/shared/components/AppImage";

export function AboutPage() {
  return (
    <div
      className="max-w-7xl mx-auto px-4 py-8 space-y-20"
      id="about_page_view"
    >
      {/* Introduction */}
      <section className="text-center max-w-3xl mx-auto space-y-6">
        <span className="bg-primary/10 text-primary font-bold px-3.5 py-1 rounded-full text-caption uppercase tracking-eyebrow inline-block">
          VỀ CHÚNG TÔI
        </span>
        <h1 className="text-h2 md:text-h1 font-bold text-foreground tracking-title leading-tight">
          Hệ sinh thái kết nối tài năng công nghệ trẻ YOU BELONG
        </h1>
        <p className="text-muted-foreground text-body-sm leading-relaxed font-sans">
          Nơi hội tụ, lan tỏa và ươm mầm các thế hệ tài năng xuất sắc đạt học
          bổng FPT Digital Talent 2026. Chúng tôi đồng hành giúp học sinh, sinh
          viên tìm kiếm cơ hội bứt phá trong tương lai.
        </p>
      </section>

      {/* Partner details */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-muted border border-border rounded-hero p-6 md:p-6">
        <div className="space-y-6">
          <div className="inline-block bg-primary/10 text-primary font-bold px-3 py-1 rounded-full text-caption uppercase tracking-eyebrow">
            Đơn vị đồng hành
          </div>
          <h2 className="text-h3 md:text-h2 font-bold text-foreground tracking-title">
            Đơn Vị Đồng Hành Tổ Chức
          </h2>
          <p className="text-muted-foreground text-body-sm leading-relaxed">
            Học bổng Nhân tài Kỷ nguyên số được bảo trợ trực tiếp bởi các đơn
            vị giáo dục và công nghệ hàng đầu Việt Nam:
          </p>

          <div className="space-y-4">
            <div className="flex gap-3 items-start">
              <div className="p-2.5 bg-card border border-border rounded-xl text-primary flex-shrink-0">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-bold text-body-sm text-foreground">
                  Tập đoàn FPT (FPT Group)
                </h4>
                <p className="text-caption text-muted-foreground">
                  Đơn vị tiên phong chuyển đổi số quốc gia, cung cấp bệ phóng
                  công nghệ hàng đầu thế giới cho thế hệ trẻ.
                </p>
              </div>
            </div>

            <div className="flex gap-3 items-start">
              <div className="p-2.5 bg-card border border-border rounded-xl text-primary flex-shrink-0">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-bold text-body-sm text-foreground">
                  Trường Đại học FPT (FPT University)
                </h4>
                <p className="text-caption text-muted-foreground">
                  Môi trường giáo dục hiện đại, định hướng thực tế toàn cầu,
                  bồi đắp tư duy công nghệ cốt lõi vượt trội.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative rounded-3xl overflow-hidden h-72 md:h-96 shadow-card border border-border">
          <AppImage
            src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=600&q=80"
            alt="FPT Campus"
            fill
            priority
            fetchPriority="high"
            sizes="(min-width: 768px) 50vw, 100vw"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
        <div className="bg-card p-6 md:p-6 rounded-3xl border border-border shadow-sm space-y-4">
          <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center">
            <Eye className="h-6 w-6" />
          </div>
          <h3 className="text-h4 font-bold text-foreground tracking-title">
            Tầm nhìn chiến lược
          </h3>
          <p className="text-muted-foreground text-body-sm leading-relaxed">
            Trở thành mạng lưới kỹ thuật số liên kết nhân tài bền vững số một
            tại Việt Nam, kết nối hàng nghìn điểm sáng công nghệ lấp lánh để
            kiến tạo lực lượng trí thức chất lượng cao.
          </p>
        </div>

        <div className="bg-card p-6 md:p-6 rounded-3xl border border-border shadow-sm space-y-4">
          <div className="w-12 h-12 bg-warning/10 text-warning rounded-2xl flex items-center justify-center">
            <Target className="h-6 w-6" />
          </div>
          <h3 className="text-h4 font-bold text-foreground tracking-title">
            Sứ mệnh cốt lõi
          </h3>
          <p className="text-muted-foreground text-body-sm leading-relaxed">
            Tạo bệ phóng bền vững, cung cấp bối cảnh thực tiễn, truyền cảm
            hứng và vinh danh xứng tầm năng lực cá nhân. Thúc đẩy tinh thần
            học tập, kết nối cộng sinh và chia sẻ trách nhiệm xã hội giữa các
            các học giả FPT Digital Talent.
          </p>
        </div>
      </section>
    </div>
  );
}
