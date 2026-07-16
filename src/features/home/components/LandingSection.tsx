"use client";

import { m } from "motion/react";
import {
  ArrowRight,
  Calendar,
  Compass,
  Headphones,
  MapPin,
  Sparkles,
  Users,
} from "lucide-react";
import type { Event, Testimonial } from "@/types/app";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { scalePreset, staggerContainerVariants, staggerItemVariants, withMotionDelay } from "@/lib/motion";
import { AppImage } from "@/shared/components/AppImage";

interface LandingSectionProps {
  onNavigate: (view: string) => void;
  featuredEvent: Event | undefined;
  testimonials: Testimonial[];
}

const communityCards = [
  {
    icon: Compass,
    title: "Tinh Hoa Map",
    desc: "Ð?t d?u ?n trên b?n d? và tìm nh?ng ngu?i b?n cùng hu?ng di.",
  },
  {
    icon: Users,
    title: "H? so h?c gi?",
    desc: "Xây d?ng hình ?nh cá nhân, huy hi?u xác th?c và câu chuy?n riêng.",
  },
  {
    icon: Calendar,
    title: "S? ki?n",
    desc: "Theo dõi ho?t d?ng, dang ký tham gia và luu l?i hành trình.",
  },
  {
    icon: Headphones,
    title: "YOU RADIO",
    desc: "Nghe chia s? d?nh hu?ng t? chuyên gia, c?u h?c gi? và c?ng d?ng.",
  },
] as const;

const stats = [
  { value: "6", label: "hòn d?o c?ng d?ng" },
  { value: "63", label: "t?nh/thành k?t n?i" },
  { value: "24/7", label: "không gian d?ng hành" },
] as const;

export function LandingSection({
  onNavigate,
  featuredEvent,
  testimonials,
}: LandingSectionProps) {
  const eventTitle = featuredEvent?.name ?? "YOU BELONG Launch Day 2026";
  const eventLocation =
    featuredEvent?.location ?? "FPT University Hoa Lac Campus, Hà N?i";
  const eventDate = featuredEvent?.date ?? "S?p công b?";
  const eventDescription =
    featuredEvent?.desc ??
    "S? ki?n kh?i d?ng c?ng d?ng, noi các h?c gi? g?p g?, k?t n?i và b?t d?u hành trình trên Tinh Hoa Map.";

  return (
    <main className="overflow-hidden bg-page-gradient text-foreground">
      <section className="relative mx-auto flex w-full max-w-[1480px] flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="pointer-events-none absolute left-[-6%] top-16 h-56 w-56 rounded-full bg-accent/16 blur-3xl" />
        <div className="pointer-events-none absolute right-[-4%] top-0 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />

        <m.div
          variants={staggerContainerVariants}
          initial="hidden"
          animate="visible"
          className="relative grid min-h-[540px] items-center gap-6 rounded-hero border border-border bg-card/78 p-5 shadow-card backdrop-blur-xl md:p-6 lg:grid-cols-[1.02fr_0.98fr] lg:p-6"
        >
          <div className="max-w-2xl">
            <m.div
              variants={staggerItemVariants}
            >
              <Badge className="border-border bg-accent-soft px-3 py-1.5 text-info shadow-none">
                <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                C?ng d?ng h?c gi? tr?
              </Badge>
            </m.div>

            <m.h1
              variants={staggerItemVariants}
              className="mt-5 max-w-2xl text-h1 font-semibold leading-[1.08] tracking-title text-foreground sm:text-display lg:text-display"
            >
              Noi m?i h?c gi? tìm th?y v? trí c?a mình.
            </m.h1>

            <m.p
              variants={staggerItemVariants}
              className="mt-5 max-w-lg text-body leading-7 text-muted-foreground sm:text-body-lg"
            >
              YOU BELONG k?t n?i h?c gi? FPT Digital Talent qua b?n d?, h? so,
              s? ki?n và nh?ng câu chuy?n truy?n c?m h?ng.
            </m.p>

            <m.div
              variants={staggerItemVariants}
              className="mt-7 flex flex-col gap-2.5 sm:flex-row"
            >
              <Button
                size="lg"
                onClick={() => onNavigate("map")}
                className="h-11 cursor-pointer rounded-xl bg-primary px-5 text-primary-foreground shadow-xs hover:bg-primary-hover"
              >
                Khám phá b?n d?
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => onNavigate("auth")}
                className="h-11 cursor-pointer rounded-xl border-border bg-card/80 px-5 text-primary hover:bg-primary-soft hover:text-primary-hover"
              >
                Tham gia c?ng d?ng
              </Button>
            </m.div>

            <m.div
              variants={staggerItemVariants}
              className="mt-8 grid max-w-lg grid-cols-3 gap-2.5"
            >
              {stats.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-border bg-card/82 px-3.5 py-3 shadow-card"
                >
                  <div className="text-h3 font-semibold text-primary">
                    {item.value}
                  </div>
                  <p className="mt-1 text-caption font-semibold leading-5 text-muted-foreground">
                    {item.label}
                  </p>
                </div>
              ))}
            </m.div>
          </div>

          <m.div
            variants={staggerItemVariants}
            className="relative mx-auto w-full max-w-[500px]"
          >
            <div className="absolute inset-4 rounded-full bg-accent/16 blur-3xl" />
            <div className="relative rounded-3xl border border-border bg-hero-gradient p-3.5 shadow-card">
              <div className="rounded-2xl border border-card/80 bg-card/78 p-4 backdrop-blur-sm">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                      Tinh Hoa Map
                    </p>
                    <h2 className="mt-1 text-h4 font-semibold text-foreground">
                      C?ng d?ng trên b?n d?
                    </h2>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
                    <MapPin className="h-5 w-5" />
                  </div>
                </div>

                <div className="relative h-[280px] overflow-hidden rounded-xl border border-border bg-background sm:h-[330px]">
                  <div className="absolute left-1/2 top-1/2 h-56 w-36 -translate-x-1/2 -translate-y-1/2 rounded-blob-c bg-accent-soft" />
                  <div className="absolute left-[46%] top-[14%] h-16 w-24 rounded-blob-b bg-card shadow-card" />
                  <div className="absolute left-[32%] top-[32%] h-20 w-28 rounded-blob-d bg-card shadow-card" />
                  <div className="absolute left-[50%] top-[49%] h-24 w-32 rounded-blob-a bg-card shadow-card" />
                  <div className="absolute left-[40%] top-[70%] h-16 w-24 rounded-blob-e bg-card shadow-card" />

                  {[
                    ["left-[30%] top-[24%]", "hsl(var(--primary))"],
                    ["left-[58%] top-[30%]", "hsl(var(--accent))"],
                    ["left-[42%] top-[45%]", "hsl(var(--accent))"],
                    ["left-[64%] top-[58%]", "hsl(var(--primary))"],
                    ["left-[38%] top-[70%]", "hsl(var(--warning))"],
                  ].map(([position, color], index) => (
                    <m.span
                      key={`${position}-${color}`}
                      {...withMotionDelay(scalePreset, 0.16 + index * 0.04)}
                      className={`absolute ${position} h-3.5 w-3.5 rounded-full border-2 border-card shadow-card`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </m.div>
        </m.div>

        <m.section
          variants={staggerContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
        >
          {communityCards.map((item) => {
            const Icon = item.icon;
            return (
              <m.div
                key={item.title}
                variants={staggerItemVariants}
                whileHover={{ y: -2 }}
              >
                <Card className="h-full rounded-2xl border-border bg-card/88 shadow-card transition-shadow hover:shadow-card">
                  <CardContent className="p-5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-body-lg font-semibold tracking-title text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-body-sm leading-6 text-muted-foreground">
                      {item.desc}
                    </p>
                  </CardContent>
                </Card>
              </m.div>
            );
          })}
        </m.section>

        <m.section
          variants={staggerItemVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="grid items-center gap-6 rounded-3xl border border-border bg-card/82 p-5 shadow-card backdrop-blur-sm md:p-6 lg:grid-cols-[0.9fr_1.1fr] lg:p-6"
        >
          <div className="relative min-h-[240px] overflow-hidden rounded-2xl border border-border bg-accent-soft">
            {featuredEvent?.image ? (
              <AppImage
                src={featuredEvent.image}
                alt={eventTitle}
                fill
                sizes="(min-width: 1024px) 45vw, 100vw"
                referrerPolicy="no-referrer"
                className="object-cover"
              />
            ) : (
              <div className="absolute inset-0 bg-memory-gradient" />
            )}
            <div className="absolute left-4 top-4 rounded-full border border-card/70 bg-card/82 px-3 py-1.5 text-caption font-semibold text-primary shadow-card backdrop-blur">
              S? ki?n n?i b?t
            </div>
          </div>

          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-body-sm font-semibold text-primary">
              <Calendar className="h-4 w-4" />
              {eventDate}
            </p>
            <h2 className="mt-3 text-h3 font-semibold leading-tight tracking-title text-foreground md:text-h2">
              {eventTitle}
            </h2>
            <p className="mt-4 line-clamp-3 text-body-sm leading-7 text-muted-foreground md:text-body">
              {eventDescription}
            </p>
            <div className="mt-5 rounded-xl border border-border bg-muted p-3.5">
              <p className="text-caption font-semibold tracking-eyebrow text-muted-foreground">
                Ð?a di?m
              </p>
              <p className="mt-1 text-body-sm font-semibold text-foreground">
                {eventLocation}
              </p>
            </div>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Button
                onClick={() => onNavigate("events")}
                className="h-11 cursor-pointer rounded-xl bg-primary text-primary-foreground hover:bg-primary-hover"
              >
                Xem s? ki?n
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                onClick={() => onNavigate("gallery")}
                className="h-11 cursor-pointer rounded-xl border-border bg-card text-primary hover:bg-primary-soft"
              >
                Xem thu vi?n
              </Button>
            </div>
          </div>
        </m.section>

        {testimonials.length > 0 && (
          <m.section
            variants={staggerContainerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="rounded-3xl border border-border bg-card/78 p-5 shadow-card md:p-6"
          >
            <m.div
              variants={staggerItemVariants}
              className="max-w-2xl"
            >
              <Badge className="border-border bg-accent-soft text-info shadow-none">
                C?m nh?n h?c gi?
              </Badge>
              <h2 className="mt-3 text-h3 font-semibold tracking-title text-foreground">
                Nh?ng câu chuy?n dang l?n lên cùng c?ng d?ng
              </h2>
            </m.div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {testimonials.slice(0, 2).map((item) => (
                <m.blockquote
                  key={item.id}
                  variants={staggerItemVariants}
                  className="rounded-xl border border-border bg-muted p-4"
                >
                  <p className="text-body-sm leading-7 text-muted-foreground">
                    &quot;{item.text}&quot;
                  </p>
                  <footer className="mt-4 text-body-sm font-semibold text-foreground">
                    {item.scholarName}
                  </footer>
                </m.blockquote>
              ))}
            </div>
          </m.section>
        )}
      </section>
    </main>
  );
}
