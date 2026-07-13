"use client";

import { motion } from "motion/react";
import {
  Compass,
  Users,
  Calendar,
  ArrowRight,
  Quote,
  Star,
  ShieldCheck,
} from "lucide-react";
import type { Event, Testimonial } from "@/types/app";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { fadeInUp, fadeInUpTransition } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { AppImage } from "@/shared/components/AppImage";

interface LandingSectionProps {
  onNavigate: (view: string) => void;
  featuredEvent: Event | undefined;
  testimonials: Testimonial[];
}

const FEATURES = [
  {
    icon: Compass,
    iconClass: "bg-primary/10 text-primary",
    title: "Bản đồ số Tinh Hoa Map",
    desc: "Tọa độ vinh danh trực quan. Mỗi học giả xuất hiện với hồ sơ cá nhân độc lập cùng mạng lưới kết nối ánh sáng rực rỡ.",
  },
  {
    icon: ShieldCheck,
    iconClass: "bg-secondary/10 text-secondary",
    title: "Huy hiệu Học giả Tinh Hoa",
    desc: "Hệ thống xác thực uy tín thông qua email chứng nhận đạt học bổng được duyệt bởi BTC.",
  },
  {
    icon: Calendar,
    iconClass: "bg-accent/10 text-accent",
    title: "Hành trình trải nghiệm",
    desc: "Cập nhật và đăng ký tham gia các sự kiện đặc quyền như FPT Company Tour hay buổi gặp gỡ đại sứ quán.",
  },
  {
    icon: Users,
    iconClass: "bg-primary/10 text-primary dark:bg-accent/10 dark:text-accent",
    title: "Chương trình YOU RADIO",
    desc: "Chuỗi đối thoại định hướng nghề nghiệp và truyền cảm hứng thực tế từ các chuyên gia và học giả.",
  },
] as const;

const JOURNEY_ITEMS = [
  {
    img: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=600&q=80",
    alt: "Company Tour",
    tag: "Hoạt động kiến tập",
    tagVariant: "success" as const,
    title: "Company Tour - F-Town 3",
    desc: "Tham quan tổ hợp văn phòng xanh chuẩn Silicon Valley tại TP. HCM, khám phá các phòng Lab thực nghiệm công nghệ cốt lõi AI và Robotics.",
  },
  {
    img: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=600&q=80",
    alt: "US Embassy",
    tag: "Đối thoại ngoại giao",
    tagVariant: "warning" as const,
    title: "Sự kiện tại Đại sứ quán Hoa Kỳ",
    desc: "Giao lưu trực tiếp cùng các Tham tán, Tùy viên văn hóa, mở ra định hướng cơ hội nhận học bổng du học và phát triển sự nghiệp quốc tế.",
  },
  {
    img: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=600&q=80",
    alt: "Big Event 2026",
    tag: "Vinh danh & Trao giải",
    tagVariant: "default" as const,
    title: "Big Event Trao Học Bổng 2026",
    desc: "Đêm đại hội lung linh hội tụ các anh tài kỷ nguyên số FPT trên toàn quốc, kích hoạt Bản đồ kết nối ánh sáng Tinh Hoa Map.",
  },
] as const;

export function LandingSection({
  onNavigate,
  featuredEvent,
  testimonials,
}: LandingSectionProps) {
  return (
    <div className="flex flex-col gap-24 pb-16">
      {/* Hero */}
      <section className="relative mx-auto w-full max-w-7xl overflow-hidden rounded-[40px] border border-primary/20 bg-gradient-to-br from-slate-950 via-[hsl(155,80%,8%)] to-primary px-8 py-20 text-white shadow-2xl dark:border-primary/30 md:py-28">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(16,185,129,0.15),transparent_50%)]" />
        <div className="absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-accent opacity-20 blur-[150px]" />

        <div className="relative z-10 mx-auto max-w-4xl text-center">
          <motion.div
            {...fadeInUp}
            transition={fadeInUpTransition(0)}
            className="mb-8 inline-flex items-center gap-1.5 rounded-full border border-accent/20 bg-accent/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-accent"
          >
            <Star className="h-3.5 w-3.5 fill-accent" />
            Cộng đồng FPT Digital Talent 2026
          </motion.div>

          <motion.h1
            {...fadeInUp}
            transition={fadeInUpTransition(0.1)}
            className="mb-6 bg-gradient-to-r from-white via-emerald-100 to-amber-200 bg-clip-text font-sans text-4xl font-extrabold leading-[1.1] tracking-tight text-transparent md:text-6xl"
          >
            YOU BELONG <br />
            Tinh Hoa Map
          </motion.h1>

          <motion.p
            {...fadeInUp}
            transition={fadeInUpTransition(0.2)}
            className="mx-auto mb-10 max-w-2xl font-sans text-slate-300 leading-relaxed md:text-lg"
          >
            Nền tảng kết nối nhân tài độc quyền dành cho các học giả nhận Học
            bổng Nhân tài Kỷ nguyên số Việt Nam. Cùng nhau hội tụ, lan tỏa và
            định hình tương lai công nghệ nước nhà.
          </motion.p>

          <motion.div
            {...fadeInUp}
            transition={fadeInUpTransition(0.3)}
            className="flex flex-col justify-center gap-4 sm:flex-row"
          >
            <Button
              size="lg"
              onClick={() => onNavigate("map")}
              className="cursor-pointer gap-2 border border-primary/30 text-base hover:scale-[1.02]"
            >
              <Compass className="h-5 w-5" />
              Khám phá Tinh Hoa Map
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => onNavigate("auth")}
              className="cursor-pointer gap-2 border-white/10 bg-white/10 text-base text-white hover:scale-[1.02] hover:border-white/20 hover:bg-white/15 hover:text-white"
            >
              Tham gia cộng đồng
              <ArrowRight className="h-5 w-5" />
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Vision & Features */}
      <section className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-4 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <Badge variant="outline" className="border-primary/20 bg-primary/10 text-primary">
            Sứ Mệnh YOU BELONG
          </Badge>
          <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-foreground md:text-4xl">
            Mỗi tài năng là một điểm sáng, cùng thắp sáng bản đồ số
          </h2>
          <p className="font-sans leading-relaxed text-muted-foreground">
            YOU BELONG không chỉ đơn thuần là một website vinh danh, mà là
            &quot;cổng thông tin&quot; chuyển đổi kết nối thực, là ngôi nhà
            chung thúc đẩy sự phát triển của những người trẻ xuất chúng.
          </p>
          <div className="grid grid-cols-2 gap-4 pt-4">
            <Card className="rounded-2xl border-primary/10 bg-primary/5">
              <CardContent className="p-4">
                <span className="text-3xl font-extrabold text-primary">34+</span>
                <p className="mt-1 text-xs font-bold uppercase text-muted-foreground">
                  Tỉnh thành kết nối
                </p>
              </CardContent>
            </Card>
            <Card className="rounded-2xl border-secondary/20 bg-secondary/5">
              <CardContent className="p-4">
                <span className="text-3xl font-extrabold text-secondary">70%+</span>
                <p className="mt-1 text-xs font-bold uppercase text-muted-foreground">
                  Học sinh đăng ký
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:col-span-7">
          {FEATURES.map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.title}
                className="rounded-3xl transition-shadow hover:shadow-md"
              >
                <CardHeader className="space-y-4">
                  <div
                    className={cn(
                      "flex h-12 w-12 items-center justify-center rounded-2xl",
                      item.iconClass,
                    )}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-lg">{item.title}</CardTitle>
                  <CardDescription className="text-sm leading-relaxed">
                    {item.desc}
                  </CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Featured Event */}
      {featuredEvent && (
        <section className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 rounded-[40px] border border-border bg-muted/50 p-8 md:p-12 lg:grid-cols-12">
          <div className="group relative overflow-hidden rounded-3xl border border-border shadow-lg lg:col-span-5">
            <AppImage
              src={featuredEvent.image}
              alt={featuredEvent.name}
              width={720}
              height={480}
              referrerPolicy="no-referrer"
              className="h-72 w-full object-cover transition-transform duration-500 group-hover:scale-105 md:h-96"
            />
            <Badge className="absolute left-4 top-4 uppercase shadow">
              Sự kiện nổi bật sắp diễn ra
            </Badge>
          </div>

          <div className="space-y-6 lg:col-span-7">
            <div className="flex items-center gap-1.5 font-mono text-sm font-bold text-primary">
              <Calendar className="h-4 w-4" />
              {featuredEvent.date}
            </div>
            <h2 className="text-2xl font-extrabold leading-snug tracking-tight text-foreground md:text-3xl">
              {featuredEvent.name}
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
              {featuredEvent.desc}
            </p>
            <Card className="rounded-2xl">
              <CardContent className="space-y-2 p-4">
                <span className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Địa điểm
                </span>
                <p className="text-sm font-bold text-foreground">
                  {featuredEvent.location}
                </p>
              </CardContent>
            </Card>
            <div className="flex gap-4 pt-2">
              <Button
                onClick={() => onNavigate("events")}
                className="cursor-pointer gap-1.5"
              >
                Đăng ký ngay
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                onClick={() => onNavigate("events")}
                className="cursor-pointer"
              >
                Xem chi tiết
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Journey Gallery */}
      <section className="mx-auto w-full max-w-7xl space-y-12 px-4 text-center">
        <div className="mx-auto max-w-2xl space-y-4">
          <Badge variant="outline" className="border-primary/20 bg-primary/10 text-primary">
            Hành Trình Gắn Kết
          </Badge>
          <h2 className="text-3xl font-extrabold tracking-tight text-foreground">
            Hành Trình cùng Tinh Hoa
          </h2>
          <p className="text-sm text-muted-foreground">
            Khoảnh khắc lấp lánh ghi lại kỷ niệm tràn đầy nhiệt huyết trong
            các chuyến dã ngoại, thực tập công nghệ và giao lưu ngoại giao.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {JOURNEY_ITEMS.map((item) => (
            <Card
              key={item.title}
              className="group overflow-hidden rounded-3xl transition-all hover:shadow-md"
            >
              <div className="relative h-56 overflow-hidden">
                <AppImage
                  src={item.img}
                  alt={item.alt}
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <CardContent className="space-y-2 p-6 text-left">
                <Badge variant={item.tagVariant} className="font-mono text-[10px]">
                  {item.tag}
                </Badge>
                <h3 className="text-lg font-bold text-foreground">{item.title}</h3>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {item.desc}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Button
          variant="link"
          onClick={() => onNavigate("gallery")}
          className="cursor-pointer gap-2 text-primary"
        >
          Xem toàn bộ thư viện hành trình
          <ArrowRight className="h-4 w-4" />
        </Button>
      </section>

      {/* Testimonials */}
      {testimonials.length > 0 && (
      <section className="relative mx-auto w-full max-w-7xl overflow-hidden rounded-[40px] border border-primary/20 bg-gradient-to-tr from-slate-900 to-[hsl(155,80%,10%)] px-6 py-16 text-white shadow-xl dark:from-card dark:to-primary/20 md:py-20">
        <div className="absolute right-10 top-10 h-48 w-48 rounded-full bg-accent/10 blur-[80px]" />

        <div className="relative z-10 mx-auto max-w-4xl space-y-12 text-center">
          <div className="space-y-4">
            <span className="block font-mono text-xs font-bold uppercase tracking-wider text-accent">
              Cảm nhận học giả
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight md:text-3xl">
              Học Viên Nói Gì Về Chúng Tôi
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-8 text-left md:grid-cols-2">
            {testimonials.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between space-y-6 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md"
              >
                <p className="relative text-sm italic leading-relaxed text-slate-300 md:text-base">
                  <Quote className="absolute -left-3 -top-4 h-8 w-8 text-accent/20" />
                  &quot;{item.text}&quot;
                </p>
                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12 rounded-xl">
                    <AvatarImage
                      src={item.avatar}
                      alt={item.scholarName}
                      referrerPolicy="no-referrer"
                    />
                    <AvatarFallback>{item.scholarName.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h4 className="text-sm font-bold text-white">
                      {item.scholarName}
                    </h4>
                    <p className="mt-0.5 text-xs font-medium text-accent">
                      {item.school}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}
    </div>
  );
}
