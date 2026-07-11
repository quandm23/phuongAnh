import type { MapPin, Scholar, ScholarProfile } from "@/types/app";
import type { Event, EventAgendaItem, EventRegistration } from "@/types/app";
import type { EventResponse } from "@/types/event";

const DEFAULT_AVATAR_URL =
  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80";

export function formatEventDateLabel(startAt: string) {
  const date = new Date(startAt);
  if (Number.isNaN(date.getTime())) {
    return startAt;
  }

  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function toLegacyEvent(event: EventResponse): Event {
  return {
    id: event.id,
    name: event.title,
    desc: event.description,
    image: event.coverImageUrl || "",
    date: formatEventDateLabel(event.startAt),
    startAt: event.startAt,
    endAt: event.endAt,
    registrationDeadline: event.registrationDeadline,
    location: event.locationName,
    cost: "Miễn phí",
    status:
      event.status === "REGISTRATION_OPEN"
        ? "registering"
        : event.status === "ENDED"
          ? "ended"
          : event.status === "DRAFT"
            ? "draft"
            : "upcoming",
    capacity: event.capacity,
    agenda: event.agenda.map<EventAgendaItem>((item) => ({
      id: item.id,
      startTime: new Date(item.startAt).toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      endTime: new Date(item.endAt).toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      title: item.title,
      description: item.description ?? "",
    })),
    speakers: event.speakers.map((speaker) => speaker.fullName),
    registrations: Array.from({ length: event.registeredCount }).map<EventRegistration>((_, index) => ({
      id: `${event.id}-registration-${index}`,
      scholarId: "",
      scholarName: "Học giả",
      scholarEmail: "",
      registeredAt: event.createdAt ?? event.startAt,
      qrCode: "",
      attendanceStatus: "REGISTERED",
      checkedInAt: null,
    })),
  };
}

export function scholarFromProfile(profile: ScholarProfile): Scholar {
  const verified = profile.verification?.verified ?? false;

  return {
    id: profile.id,
    name: profile.fullName || profile.displayName || profile.email,
    avatar: profile.avatarUrl || DEFAULT_AVATAR_URL,
    email: profile.email,
    province: "Việt Nam",
    school: profile.university || "Cộng đồng học giả FPT",
    desiredMajor: profile.major || "Chưa cập nhật",
    interestField: profile.headline || "Học giả YOU BELONG",
    intro: profile.bio || "Hồ sơ đang được cập nhật.",
    direction: "Xây dựng hành trình học tập và kết nối cùng cộng đồng.",
    verified,
    badge: verified,
    connections: [],
  };
}

export function scholarFromMapPin(pin: MapPin): Scholar {
  const verified = pin.verification?.verified ?? false;

  return {
    id: pin.scholarProfileId || pin.id,
    name: pin.scholarDisplayName || pin.scholarName,
    avatar: pin.avatarUrl || DEFAULT_AVATAR_URL,
    email: "",
    province: pin.provinceName || "Việt Nam",
    school: pin.cycleName || "YOU BELONG",
    desiredMajor: pin.islandName || "Tinh Hoa Map",
    interestField: pin.headline || pin.note || "Học giả YOU BELONG",
    intro: pin.note || "Sẵn sàng kết nối với cộng đồng Tinh Hoa.",
    direction: pin.islandName || "Phát triển cùng cộng đồng YOU BELONG.",
    verified,
    badge: verified,
    connections: [],
  };
}
