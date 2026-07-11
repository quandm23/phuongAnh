import { ApiClientError, getStoredAuthSession } from "@/services/auth/authService";
import { apiRequest } from "@/services/api/apiClient";
import type {
  Scholar,
  ScholarProfile,
  ScholarProfileDraft,
  ScholarProfilePrivacy,
  ScholarVerification,
} from "@/types/app";

interface ScholarProfileResponseDto {
  id: string;
  userId: string;
  email: string;
  fullName: string | null;
  displayName: string | null;
  headline: string | null;
  bio: string | null;
  avatarUrl: string | null;
  dateOfBirth: string | null;
  gender: ScholarProfile["gender"] | null;
  phoneNumber: string | null;
  university: string | null;
  major: string | null;
  cohortYear: number | null;
  graduationYear: number | null;
  linkedinUrl: string | null;
  githubUrl: string | null;
  facebookUrl: string | null;
  websiteUrl: string | null;
  verification: ScholarVerification;
  privacy: ScholarProfilePrivacy;
  createdAt: string | null;
  updatedAt: string | null;
}

export const AVATAR_MAX_SIZE_BYTES = 5 * 1024 * 1024;
export const AVATAR_ALLOWED_CONTENT_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

function getAccessToken() {
  const session = getStoredAuthSession();
  if (!session?.accessToken) {
    throw new ApiClientError("Vui lòng đăng nhập lại để tiếp tục.", 401);
  }
  return session.accessToken;
}

function toText(value: string | null | undefined) {
  return value ?? "";
}

function toProfile(model: ScholarProfileResponseDto): ScholarProfile {
  return {
    id: model.id,
    userId: model.userId,
    email: model.email,
    fullName: toText(model.fullName),
    displayName: toText(model.displayName),
    headline: toText(model.headline),
    bio: toText(model.bio),
    avatarUrl: toText(model.avatarUrl),
    dateOfBirth: toText(model.dateOfBirth),
    gender: model.gender ?? "",
    phoneNumber: toText(model.phoneNumber),
    university: toText(model.university),
    major: toText(model.major),
    cohortYear: model.cohortYear?.toString() ?? "",
    graduationYear: model.graduationYear?.toString() ?? "",
    linkedinUrl: toText(model.linkedinUrl),
    githubUrl: toText(model.githubUrl),
    facebookUrl: toText(model.facebookUrl),
    websiteUrl: toText(model.websiteUrl),
    verification: model.verification,
    privacy: model.privacy,
    createdAt: model.createdAt,
    updatedAt: model.updatedAt,
  };
}

function toNullableText(value: string) {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function toNullableNumber(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

function toRequestBody(draft: ScholarProfileDraft) {
  return {
    fullName: draft.fullName.trim(),
    displayName: toNullableText(draft.displayName),
    headline: toNullableText(draft.headline),
    bio: toNullableText(draft.bio),
    avatarUrl: toNullableText(draft.avatarUrl),
    dateOfBirth: toNullableText(draft.dateOfBirth),
    gender: draft.gender || null,
    phoneNumber: toNullableText(draft.phoneNumber),
    university: toNullableText(draft.university),
    major: toNullableText(draft.major),
    cohortYear: toNullableNumber(draft.cohortYear),
    graduationYear: toNullableNumber(draft.graduationYear),
    linkedinUrl: toNullableText(draft.linkedinUrl),
    githubUrl: toNullableText(draft.githubUrl),
    facebookUrl: toNullableText(draft.facebookUrl),
    websiteUrl: toNullableText(draft.websiteUrl),
  };
}

export function validateAvatarUploadFile(file: File) {
  if (!AVATAR_ALLOWED_CONTENT_TYPES.includes(file.type as (typeof AVATAR_ALLOWED_CONTENT_TYPES)[number])) {
    return "Chỉ hỗ trợ ảnh JPG, PNG và WEBP.";
  }

  if (file.size > AVATAR_MAX_SIZE_BYTES) {
    return "Ảnh đại diện vượt quá giới hạn 5 MB.";
  }

  return null;
}

export function buildDraftFromScholar(scholar: Scholar): ScholarProfileDraft {
  return {
    fullName: scholar.name,
    displayName: scholar.name,
    headline: scholar.interestField,
    bio: scholar.intro,
    avatarUrl: scholar.avatar,
    dateOfBirth: "",
    gender: "",
    phoneNumber: "",
    university: scholar.school,
    major: scholar.desiredMajor,
    cohortYear: "",
    graduationYear: "",
    linkedinUrl: "",
    githubUrl: "",
    facebookUrl: "",
    websiteUrl: "",
  };
}

export function buildDraftFromProfile(profile: ScholarProfile): ScholarProfileDraft {
  return {
    fullName: profile.fullName,
    displayName: profile.displayName,
    headline: profile.headline,
    bio: profile.bio,
    avatarUrl: profile.avatarUrl,
    dateOfBirth: profile.dateOfBirth,
    gender: profile.gender,
    phoneNumber: profile.phoneNumber,
    university: profile.university,
    major: profile.major,
    cohortYear: profile.cohortYear,
    graduationYear: profile.graduationYear,
    linkedinUrl: profile.linkedinUrl,
    githubUrl: profile.githubUrl,
    facebookUrl: profile.facebookUrl,
    websiteUrl: profile.websiteUrl,
  };
}

export function mergeScholarWithProfile(scholar: Scholar, profile: ScholarProfile): Scholar {
  const verified = profile.verification.verified;

  return {
    ...scholar,
    id: profile.id || scholar.id,
    name: profile.fullName || scholar.name,
    avatar: profile.avatarUrl || scholar.avatar,
    email: profile.email || scholar.email,
    school: profile.university || scholar.school,
    desiredMajor: profile.major || scholar.desiredMajor,
    interestField: profile.headline || scholar.interestField,
    intro: profile.bio || scholar.intro,
    verified,
    badge: verified,
  };
}

export function defaultPrivacy(): ScholarProfilePrivacy {
  return {
    profileVisibility: "PUBLIC",
    showEmail: false,
    showPhoneNumber: false,
    showDateOfBirth: false,
    showSocialLinks: true,
  };
}

export function defaultVerification(verified = false): ScholarVerification {
  return {
    status: verified ? "VERIFIED" : "PENDING",
    verified,
    verifiedAt: null,
  };
}

export async function getMyScholarProfile() {
  try {
    const response = await apiRequest<ScholarProfileResponseDto>({
      url: "/api/v1/scholars/me",
      method: "GET",
      headers: { Authorization: `Bearer ${getAccessToken()}` },
    });
    return toProfile(response);
  } catch (error) {
    if (error instanceof ApiClientError && error.status === 404) {
      return null;
    }
    throw error;
  }
}

export async function saveMyScholarProfile(
  draft: ScholarProfileDraft,
  profileId?: string | null,
) {
  const response = await apiRequest<ScholarProfileResponseDto>({
    url: profileId ? `/api/v1/scholars/${profileId}` : "/api/v1/scholars",
    method: profileId ? "PUT" : "POST",
    data: toRequestBody(draft),
    headers: { Authorization: `Bearer ${getAccessToken()}` },
  });

  return toProfile(response);
}

export async function uploadMyScholarAvatar(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await apiRequest<ScholarProfileResponseDto>({
    url: "/api/v1/scholars/me/avatar",
    method: "POST",
    data: formData,
    headers: { Authorization: `Bearer ${getAccessToken()}` },
  });

  return toProfile(response);
}

export function updateMyScholarPrivacy(privacy: ScholarProfilePrivacy) {
  return apiRequest<ScholarProfilePrivacy>({
    url: "/api/v1/scholars/me/privacy",
    method: "PUT",
    data: privacy,
    headers: { Authorization: `Bearer ${getAccessToken()}` },
  });
}
