import type { ReactNode } from "react";

export interface ChildrenProps {
  children: ReactNode;
}

export type ScholarGender = "MALE" | "FEMALE" | "OTHER" | "PREFER_NOT_TO_SAY";
export type ScholarProfileVisibility = "PUBLIC" | "SCHOLARS_ONLY" | "PRIVATE";
export type ScholarVerificationStatus = "PENDING" | "VERIFIED" | "REJECTED";

export interface ScholarProfilePrivacy {
  profileVisibility: ScholarProfileVisibility;
  showEmail: boolean;
  showPhoneNumber: boolean;
  showDateOfBirth: boolean;
  showSocialLinks: boolean;
}

export interface ScholarVerification {
  status: ScholarVerificationStatus;
  verified: boolean;
  verifiedAt: string | null;
}

export interface ScholarProfile {
  id: string;
  userId: string;
  email: string;
  fullName: string;
  displayName: string;
  headline: string;
  bio: string;
  avatarUrl: string;
  dateOfBirth: string;
  gender: ScholarGender | "";
  phoneNumber: string;
  university: string;
  major: string;
  cohortYear: string;
  graduationYear: string;
  linkedinUrl: string;
  githubUrl: string;
  facebookUrl: string;
  websiteUrl: string;
  verification: ScholarVerification;
  privacy: ScholarProfilePrivacy;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface ScholarProfileDraft {
  fullName: string;
  displayName: string;
  headline: string;
  bio: string;
  avatarUrl: string;
  dateOfBirth: string;
  gender: ScholarGender | "";
  phoneNumber: string;
  university: string;
  major: string;
  cohortYear: string;
  graduationYear: string;
  linkedinUrl: string;
  githubUrl: string;
  facebookUrl: string;
  websiteUrl: string;
}

export interface MapProvince {
  id: string;
  code: string;
  name: string;
  slug: string;
  type: string;
  region: string;
  centroidLatitude: number | string;
  centroidLongitude: number | string;
  displayOrder: number;
}

export interface MapCycle {
  id: string;
  code: string;
  name: string;
  slug: string;
  startYear: number;
  endYear: number;
  status: string;
  displayOrder: number;
}

export interface PinDraft {
  provinceId: string;
  islandId: string;
  cycleId: string;
  note: string;
  positionX: string;
  positionY: string;
}

export interface MapPin {
  id: string;
  scholarProfileId: string;
  scholarName: string;
  scholarDisplayName: string;
  avatarUrl: string;
  headline: string;
  provinceId: string;
  provinceName: string;
  islandId: string;
  islandName: string;
  cycleId: string;
  cycleName: string;
  note: string;
  positionX: number | string;
  positionY: number | string;
  ownedByCurrentUser: boolean;
  verification: ScholarVerification;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface MapIsland {
  id: string;
  code: string;
  name: string;
  slug: string;
  theme: string;
  description: string;
  iconKey: string;
  primaryColorHex: string;
  secondaryColorHex: string;
  centroidLatitude: number | string;
  centroidLongitude: number | string;
  displayOrder: number;
}

export interface Scholar {
  id: string;
  name: string;
  avatar: string;
  email: string;
  province: string;
  school: string;
  desiredMajor: string;
  interestField: string;
  intro: string;
  direction: string;
  verified: boolean;
  badge: boolean;
  qrCode?: string;
  emailScreenshot?: string;
  connections: string[];
}

export type EventStatus = "draft" | "registering" | "upcoming" | "ended";
export type EventAttendanceStatus = "REGISTERED" | "ATTENDED" | "ABSENT";
export type EventRegistrationActionStatus =
  | "SUCCESS"
  | "AUTH_REQUIRED"
  | "ALREADY_REGISTERED"
  | "REGISTRATION_CLOSED"
  | "CAPACITY_REACHED";

export interface EventRegistrationActionResult {
  status: EventRegistrationActionStatus;
  message: string;
}

export interface EventAgendaItem {
  id: string;
  startTime: string;
  endTime: string;
  title: string;
  description: string;
  speaker?: string;
}

export interface EventRegistration {
  id: string;
  scholarId: string;
  scholarName: string;
  scholarEmail: string;
  registeredAt: string;
  qrCode: string;
  attendanceStatus: EventAttendanceStatus;
  checkedInAt: string | null;
}

export interface EventDraft {
  name: string;
  desc: string;
  image: string;
  startAt: string;
  endAt: string;
  registrationDeadline: string;
  location: string;
  cost: string;
  status: EventStatus;
  capacity: number;
  agenda: EventAgendaItem[];
  speakers: string[];
}

export interface Event {
  id: string;
  name: string;
  desc: string;
  image: string;
  date: string;
  startAt: string;
  endAt: string;
  registrationDeadline: string;
  location: string;
  cost: string;
  status: EventStatus;
  capacity: number;
  agenda: EventAgendaItem[];
  speakers: string[];
  registrations: EventRegistration[];
}

export interface Podcast {
  id: string;
  title: string;
  desc: string;
  videoUrl: string;
  duration: string;
  views: number;
  category: string;
}

export interface Testimonial {
  id: string;
  scholarName: string;
  avatar: string;
  school: string;
  text: string;
}

export interface AppNotification {
  id: string;
  text: string;
  type: "info" | "success" | "warning";
  read: boolean;
  date: string;
}

