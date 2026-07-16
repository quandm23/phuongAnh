"use client";

import { useEffect, useMemo, useState, useRef } from "react";
import { AnimatePresence, m } from "motion/react";
import {
  ArrowRight,
  Bell,
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  GraduationCap,
  Link2,
  LoaderCircle,
  Lock,
  LogOut,
  Mail,
  Save,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import type {
  Scholar,
  ScholarProfileDraft,
  ScholarProfilePrivacy,
  ScholarVerification,
} from "@/types/app";
import { ApiClientError, getStoredAuthSession } from "@/services/auth/authService";
import {
  AVATAR_MAX_SIZE_BYTES,
  buildDraftFromProfile,
  buildDraftFromScholar,
  defaultPrivacy,
  defaultVerification,
  getMyScholarProfile,
  mergeScholarWithProfile,
  saveMyScholarProfile,
  updateMyScholarPrivacy,
  uploadMyScholarAvatar,
  validateAvatarUploadFile,
} from "@/services/profile/profileService";
import { slidePreset } from "@/lib/motion";
import {
  useMarkNotificationRead,
  useMyNotifications,
} from "@/features/notifications/hooks/useNotificationQueries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { siteConfig } from "@/config/site";
import { AppImage } from "@/shared/components/AppImage";
import { FileUploadButton } from "@/shared/components/FileUploadButton";

interface ProfilePageProps {
  user: Scholar;
  onLogout: () => void;
  onUpdateUser: (updated: Scholar) => void;
}

type ProfileTab = "profile" | "privacy" | "verification" | "notifications";

type FeedbackState = {
  tone: "success" | "error";
  message: string;
};

function getVerificationContent(verification: ScholarVerification) {
  if (verification.status === "VERIFIED") {
    return {
      badge: "Ðã xác minh",
      title: "H? so c?a b?n dã du?c xác minh",
      description: "Huy hi?u h?c gi? dang hi?n th? trên h? so và các b? m?t c?ng d?ng liên quan.",
    };
  }

  if (verification.status === "REJECTED") {
    return {
      badge: "C?n xem l?i",
      title: "H? so c?n du?c duy?t l?i",
      description: "B?n v?n dùng h? so bình thu?ng, nhung huy hi?u xác minh chua du?c phê duy?t.",
    };
  }

  return {
    badge: "Ðang ch? duy?t",
    title: "Xác minh dang du?c x? lý",
    description: "Ban t? ch?c dang xem xét tín hi?u h? so và thông tin h?c gi? c?a b?n.",
  };
}

function getVerificationStatusLabel(status: ScholarVerification["status"]) {
  switch (status) {
    case "VERIFIED":
      return "Ðã xác minh";
    case "REJECTED":
      return "B? t? ch?i";
    case "PENDING":
      return "Ðang ch? duy?t";
    default:
      return status;
  }
}

function getVisibilityLabel(value: ScholarProfilePrivacy["profileVisibility"]) {
  switch (value) {
    case "PUBLIC":
      return "Công khai";
    case "SCHOLARS_ONLY":
      return "Ch? h?c gi?";
    case "PRIVATE":
      return "Riêng tu";
    default:
      return value;
  }
}

function formatDate(value: string | null) {
  if (!value) {
    return "Chua có d? li?u";
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return parsed.toLocaleDateString("vi-VN");
}

export function ProfilePage({ user, onLogout, onUpdateUser }: ProfilePageProps) {
  const [activeTab, setActiveTab] = useState<ProfileTab>("profile");
  const [profileId, setProfileId] = useState<string | null>(null);
  const [draft, setDraft] = useState<ScholarProfileDraft>(() => buildDraftFromScholar(user));
  const [privacy, setPrivacy] = useState<ScholarProfilePrivacy>(defaultPrivacy());
  const [verification, setVerification] = useState<ScholarVerification>(defaultVerification(user.verified));
  const [avatarPreview, setAvatarPreview] = useState(user.avatar);
  const [selectedAvatarName, setSelectedAvatarName] = useState<string | null>(null);
  const [selectedAvatarSize, setSelectedAvatarSize] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingPrivacy, setIsSavingPrivacy] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const onUpdateUserRef = useRef(onUpdateUser);
  const userRef = useRef(user);
  const avatarObjectUrlRef = useRef<string | null>(null);
  const notificationsQuery = useMyNotifications({ size: 20 });
  const markNotificationReadMutation = useMarkNotificationRead();

  useEffect(() => {
    onUpdateUserRef.current = onUpdateUser;
    userRef.current = user;
  }, [onUpdateUser, user]);

  useEffect(() => {
    let cancelled = false;

    const loadProfile = async () => {
      setIsLoading(true);
      setFeedback(null);

      try {
        const profile = await getMyScholarProfile();
        if (cancelled) {
          return;
        }

        if (profile) {
          setProfileId(profile.id);
          setDraft(buildDraftFromProfile(profile));
          setPrivacy(profile.privacy);
          setVerification(profile.verification);
          setAvatarPreview(profile.avatarUrl || userRef.current.avatar);
          onUpdateUserRef.current(mergeScholarWithProfile(userRef.current, profile));
        } else {
          setProfileId(null);
          setDraft(buildDraftFromScholar(userRef.current));
          setPrivacy(defaultPrivacy());
          setVerification(defaultVerification(userRef.current.verified));
          setAvatarPreview(userRef.current.avatar);
        }
      } catch (error) {
        if (!cancelled) {
          setFeedback({
            tone: "error",
            message: error instanceof ApiClientError ? error.message : "Hi?n không th? t?i h? so c?a b?n.",
          });
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadProfile();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (avatarObjectUrlRef.current) {
        URL.revokeObjectURL(avatarObjectUrlRef.current);
      }
    };
  }, []);

  const summary = useMemo(() => getVerificationContent(verification), [verification]);
  const notifications = notificationsQuery.data?.content ?? [];
  const unreadCount = notifications.filter((item) => !item.read).length;
  const authSession = useMemo(() => getStoredAuthSession(), []);
  const isEmailVerified = authSession?.user.emailVerified ?? false;

  const verificationChecklist = useMemo(
    () => [
      {
        label: "H? tên chính th?c",
        complete: Boolean(draft.fullName.trim()),
        description: "S? d?ng tên th?t d? ban t? ch?c d? nh?n di?n.",
      },
      {
        label: "Tiêu d? và ti?u s?",
        complete: Boolean(draft.headline.trim() && draft.bio.trim()),
        description: "M?t h? so d?y d? giúp ngu?i duy?t có thêm b?i c?nh.",
      },
      {
        label: "Tru?ng h?c và chuyên ngành",
        complete: Boolean(draft.university.trim() && draft.major.trim()),
        description: "Thông tin h?c t?p là tín hi?u tin c?y quan tr?ng trên b?n d?.",
      },
      {
        label: "?nh d?i di?n",
        complete: Boolean((avatarPreview || user.avatar).trim()),
        description: "?nh d?i di?n giúp c?ng d?ng nh?n ra b?n nhanh hon.",
      },
      {
        label: "Email dã xác minh",
        complete: isEmailVerified,
        description: "Xác minh email h? tr? b?o v? huy hi?u và kh? nang khôi ph?c tài kho?n.",
      },
    ],
    [avatarPreview, draft.bio, draft.fullName, draft.headline, draft.major, draft.university, isEmailVerified, user.avatar],
  );

  const readinessCount = verificationChecklist.filter((item) => item.complete).length;
  const readinessPercent = Math.round((readinessCount / verificationChecklist.length) * 100);

  const socialFields: Array<{ key: keyof ScholarProfileDraft; label: string }> = [
    { key: "linkedinUrl", label: "Liên k?t LinkedIn" },
    { key: "githubUrl", label: "Liên k?t GitHub" },
    { key: "facebookUrl", label: "Liên k?t Facebook" },
    { key: "websiteUrl", label: "Trang web cá nhân" },
  ];

  const applyProfile = (profile: Awaited<ReturnType<typeof getMyScholarProfile>>) => {
    if (!profile) {
      return;
    }

    if (avatarObjectUrlRef.current) {
      URL.revokeObjectURL(avatarObjectUrlRef.current);
      avatarObjectUrlRef.current = null;
    }
    setProfileId(profile.id);
    setDraft(buildDraftFromProfile(profile));
    setPrivacy(profile.privacy);
    setVerification(profile.verification);
    setAvatarPreview(profile.avatarUrl || user.avatar);
    setSelectedAvatarSize(null);
    onUpdateUser(mergeScholarWithProfile(user, profile));
  };

  const handleDraftChange = (field: keyof ScholarProfileDraft, value: string) => {
    setDraft((current) => ({ ...current, [field]: value }));
  };

  const hasInvalidYearRange = () =>
    draft.cohortYear.trim() &&
    draft.graduationYear.trim() &&
    Number(draft.graduationYear) < Number(draft.cohortYear);

  const handleProfileSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    if (!draft.fullName.trim()) {
      setFeedback({ tone: "error", message: "H? và tên là b?t bu?c." });
      return;
    }

    if (hasInvalidYearRange()) {
      setFeedback({ tone: "error", message: "Nam t?t nghi?p ph?i l?n hon ho?c b?ng nam khóa." });
      return;
    }

    setIsSavingProfile(true);

    try {
      const savedProfile = await saveMyScholarProfile(draft, profileId);
      applyProfile(savedProfile);
      setFeedback({
        tone: "success",
        message: profileId ? "C?p nh?t h? so thành công." : "T?o h? so thành công.",
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message: error instanceof ApiClientError ? error.message : "Hi?n không th? luu h? so c?a b?n.",
      });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePrivacySave = async () => {
    setFeedback(null);
    setIsSavingPrivacy(true);

    try {
      const savedPrivacy = await updateMyScholarPrivacy(privacy);
      setPrivacy(savedPrivacy);
      setFeedback({ tone: "success", message: "C?p nh?t cài d?t riêng tu thành công." });
    } catch (error) {
      setFeedback({
        tone: "error",
        message: error instanceof ApiClientError ? error.message : "Hi?n không th? luu cài d?t riêng tu.",
      });
    } finally {
      setIsSavingPrivacy(false);
    }
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    const validationMessage = validateAvatarUploadFile(file);
    if (validationMessage) {
      setFeedback({ tone: "error", message: validationMessage });
      return;
    }

    if (!draft.fullName.trim()) {
      setFeedback({ tone: "error", message: "C?n nh?p h? và tên tru?c khi t?i ?nh d?i di?n." });
      return;
    }

    if (hasInvalidYearRange()) {
      setFeedback({ tone: "error", message: "Hãy s?a nam khóa và nam t?t nghi?p tru?c khi t?i ?nh d?i di?n." });
      return;
    }

    if (avatarObjectUrlRef.current) {
      URL.revokeObjectURL(avatarObjectUrlRef.current);
    }
    const previewUrl = URL.createObjectURL(file);
    avatarObjectUrlRef.current = previewUrl;
    setAvatarPreview(previewUrl);
    setSelectedAvatarName(file.name);
    setSelectedAvatarSize(file.size);
    setFeedback(null);
    setIsUploadingAvatar(true);

    try {
      let createdNewProfile = false;
      if (!profileId) {
        const createdProfile = await saveMyScholarProfile(draft, null);
        applyProfile(createdProfile);
        createdNewProfile = true;
      }

      const savedProfile = await uploadMyScholarAvatar(file);
      applyProfile(savedProfile);
      setFeedback({
        tone: "success",
        message: createdNewProfile
          ? "Ðã t?o h? so và t?i ?nh d?i di?n thành công."
          : "T?i ?nh d?i di?n thành công.",
      });
    } catch (error) {
      if (avatarObjectUrlRef.current) {
        URL.revokeObjectURL(avatarObjectUrlRef.current);
        avatarObjectUrlRef.current = null;
      }
      setAvatarPreview(draft.avatarUrl || user.avatar);
      setFeedback({
        tone: "error",
        message: error instanceof ApiClientError ? error.message : "Hi?n không th? t?i ?nh d?i di?n.",
      });
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleNotificationRead = (notificationId: string) => {
    void markNotificationReadMutation.mutateAsync(notificationId);
  };

  const tabs: Array<{ id: ProfileTab; label: string; icon: typeof User }> = [
    { id: "profile", label: "H? so", icon: User },
    { id: "privacy", label: "Riêng tu", icon: Lock },
    { id: "verification", label: "Xác minh", icon: ShieldCheck },
    { id: "notifications", label: "Thông báo", icon: Bell },
  ];

  const profileStats = [
    { label: "S?n sàng", value: `${readinessPercent}%`, icon: CheckCircle2 },
    { label: "Quy?n riêng tu", value: getVisibilityLabel(privacy.profileVisibility), icon: Globe },
    { label: "Thông báo m?i", value: unreadCount.toString(), icon: Bell },
  ];

  const selectedAvatarSizeLabel = selectedAvatarSize ? formatProfileFileSize(selectedAvatarSize) : null;

  const timelineItems = [
    {
      title: "T?o tài kho?n",
      description: "B?n dã có m?t trong c?ng d?ng YOU BELONG.",
      complete: true,
    },
    {
      title: "Hoàn thi?n h? so",
      description: `${readinessCount}/${verificationChecklist.length} tín hi?u dã s?n sàng.`,
      complete: readinessPercent >= 80,
    },
    {
      title: "Xác minh h?c gi?",
      description: getVerificationStatusLabel(verification.status),
      complete: verification.verified,
    },
  ];

  return (
    <div className="bg-background px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-[1480px] grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="space-y-6 lg:col-span-4">
          <m.div
            {...slidePreset}
            className="overflow-hidden rounded-4xl border border-border bg-card shadow-card"
          >
            <div className="relative h-44 overflow-hidden bg-primary">
              <div className="absolute -right-12 -top-16 h-44 w-44 rounded-full bg-card/20 blur-3xl" />
              <div className="absolute -bottom-16 left-10 h-40 w-40 rounded-full bg-secondary/25 blur-3xl" />
              <div className="absolute bottom-4 left-6 inline-flex items-center gap-2 rounded-full bg-card/18 px-3 py-1 text-caption font-bold uppercase tracking-eyebrow text-primary-foreground backdrop-blur">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {profileId ? "H? so dã k?t n?i" : "B?t d?u h? so"}
              </div>
            </div>

            <div className="-mt-16 px-6 pb-6">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between lg:flex-col lg:items-start xl:flex-row xl:items-end">
                <div className="relative">
                  <AppImage
                    src={avatarPreview || user.avatar}
                    alt={user.name}
                    width={128}
                    height={128}
                    referrerPolicy="no-referrer"
                    className="h-32 w-32 rounded-4xl object-cover shadow-card ring-4 ring-card"
                  />
                  {verification.verified && (
                    <span className="absolute -right-2 -top-2 inline-flex h-9 w-9 items-center justify-center rounded-2xl border-2 border-card bg-primary text-primary-foreground shadow-card">
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}
                  <FileUploadButton
                    id="profile-avatar-upload"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    disabled={isUploadingAvatar}
                    ariaLabel={isUploadingAvatar ? "Ðang t?i ?nh d?i di?n" : "T?i ?nh d?i di?n"}
                    title={isUploadingAvatar ? "Ðang t?i ?nh d?i di?n" : "T?i ?nh d?i di?n"}
                    className={`absolute -bottom-2 -right-2 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-card bg-primary text-primary-foreground shadow-card focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/40 ${isUploadingAvatar ? "cursor-wait" : "cursor-pointer hover:bg-primary-hover active:bg-primary-active"}`}
                  >
                    {isUploadingAvatar ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Camera className="h-4 w-4" aria-hidden="true" />}
                  </FileUploadButton>
                </div>

                <div className="rounded-2xl border border-border bg-background px-4 py-3 text-body-sm text-muted-foreground">
                  <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">?nh d?i di?n</p>
                  <p className="mt-2">Ch?n ?nh t? thi?t b?. H? th?ng s? t? d?ng t?i lên và luu vào h? so.</p>
                  <p className="mt-1 text-caption">JPG, PNG ho?c WEBP t?i da {(AVATAR_MAX_SIZE_BYTES / (1024 * 1024)).toFixed(0)} MB.</p>
                  {selectedAvatarName && (
                    <div className="mt-3 rounded-2xl border border-border bg-card px-3 py-2">
                      <p className="font-semibold text-foreground">{selectedAvatarName}</p>
                      {selectedAvatarSizeLabel && <p className="mt-1 text-caption text-muted-foreground">{selectedAvatarSizeLabel}</p>}
                    </div>
                  )}
                  <FileUploadButton
                    id="profile-avatar-upload-panel"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleAvatarUpload}
                    disabled={isUploadingAvatar}
                    ariaLabel={isUploadingAvatar ? "Ðang t?i ?nh d?i di?n" : selectedAvatarName ? "Thay ?nh d?i di?n" : "Ch?n ?nh d?i di?n"}
                    title={isUploadingAvatar ? "Ðang t?i ?nh d?i di?n" : selectedAvatarName ? "Thay ?nh d?i di?n" : "Ch?n ?nh d?i di?n"}
                    className="mt-3 inline-flex h-11 w-auto gap-2 rounded-2xl px-4 text-body-sm"
                  >
                    {isUploadingAvatar ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Camera className="h-4 w-4" aria-hidden="true" />}
                    {isUploadingAvatar ? "Ðang t?i..." : selectedAvatarName ? "Thay ?nh" : "Ch?n ?nh"}
                  </FileUploadButton>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-h3 font-bold tracking-title text-foreground">{draft.fullName || user.name}</h2>
                  <span className="rounded-full border border-border bg-primary-soft px-3 py-1 text-caption font-bold text-primary">
                    {summary.badge}
                  </span>
                </div>
                <p className="text-body-sm leading-6 text-muted-foreground">
                  {draft.headline || "Thêm m?t tiêu d? ng?n d? m?i ngu?i hi?u nhanh d?nh hu?ng c?a b?n."}
                </p>
                <div className="space-y-2 pt-2 text-body-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-primary" aria-hidden="true" />
                    <span>{user.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-primary" aria-hidden="true" />
                    <span>{draft.university || user.school || "Chua thêm tru?ng h?c"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-primary" aria-hidden="true" />
                    <span>{getVisibilityLabel(privacy.profileVisibility)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-3">
                {profileStats.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="rounded-xl border border-border bg-background p-3">
                      <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                      <p className="mt-3 truncate text-body-lg font-bold text-foreground">{item.value}</p>
                      <p className="mt-1 text-caption font-bold tracking-eyebrow text-muted-foreground">{item.label}</p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 space-y-2 border-t border-border pt-4">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setFeedback(null);
                        setActiveTab(tab.id);
                      }}
                      className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-body-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/70 ${activeTab === tab.id ? "border border-border bg-primary-soft text-primary" : "border border-transparent text-muted-foreground hover:bg-muted"}`}
                    >
                      <span className="flex items-center gap-2">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                        {tab.label}
                      </span>
                      {tab.id === "notifications" && unreadCount > 0 && (
                        <span className="rounded-full bg-destructive/100 px-2 py-0.5 text-caption font-bold text-primary-foreground">
                          {unreadCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 space-y-4 border-t border-border pt-5">
                <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                  Hành trình h? so
                </p>
                <div className="space-y-3">
                  {timelineItems.map((item, index) => (
                    <div key={item.title} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <span className={`flex h-8 w-8 items-center justify-center rounded-full border ${item.complete ? "border-border bg-primary-soft text-primary" : "border-border bg-card text-muted-foreground"}`}>
                          {item.complete ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : <span className="h-2 w-2 rounded-full bg-current" />}
                        </span>
                        {index < timelineItems.length - 1 && <span className="mt-2 h-8 w-px bg-border" />}
                      </div>
                      <div>
                        <p className="text-body-sm font-bold text-foreground">{item.title}</p>
                        <p className="mt-0.5 text-caption leading-5 text-muted-foreground">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-destructive/10 px-4 py-3 text-body-sm font-semibold text-destructive transition-colors hover:bg-destructive/15 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-destructive/20"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Ðang xu?t
                </button>
              </div>
            </div>
          </m.div>
        </aside>

        <section className="lg:col-span-8">
          <div className="min-h-[680px] rounded-4xl border border-border bg-card p-6 shadow-card md:p-6">
          {feedback && (
            <div className={`mb-6 rounded-2xl border px-4 py-3 text-body-sm ${feedback.tone === "error" ? "border-destructive/25 bg-destructive/10 text-destructive" : "border-border bg-primary-soft text-primary"}`}>
              {feedback.message}
            </div>
          )}

          {isLoading ? (
            <div className="flex min-h-[520px] items-center justify-center">
              <div className="flex items-center gap-3 rounded-2xl border border-border bg-primary-soft px-5 py-4 text-body-sm font-semibold text-primary">
                <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
                Ðang t?i h? so h?c gi?...
              </div>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {activeTab === "profile" && (
                <m.div key="profile" {...slidePreset} className="space-y-6">
                  <div className="space-y-2">
                    <h3 className="text-h3 font-bold tracking-title text-foreground">Thông tin h? so</h3>
                    <p className="max-w-3xl text-body-sm leading-relaxed text-muted-foreground">
                      C?p nh?t h? so h?c gi? d? th? hi?n rõ d?nh hu?ng, n?n t?ng h?c t?p và cách c?ng d?ng có th? k?t n?i v?i b?n.
                    </p>
                  </div>

                  <form onSubmit={handleProfileSave} className="space-y-6">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <InputField label="H? và tên *" value={draft.fullName} onChange={(value) => handleDraftChange("fullName", value)} />
                      <InputField label="Tên hi?n th?" value={draft.displayName} onChange={(value) => handleDraftChange("displayName", value)} />
                      <InputField label="Tiêu d? ng?n" value={draft.headline} onChange={(value) => handleDraftChange("headline", value)} />
                      <InputField label="S? di?n tho?i" value={draft.phoneNumber} onChange={(value) => handleDraftChange("phoneNumber", value)} />
                      <InputField label="Tru?ng h?c" value={draft.university} onChange={(value) => handleDraftChange("university", value)} />
                      <InputField label="Chuyên ngành" value={draft.major} onChange={(value) => handleDraftChange("major", value)} />
                      <InputField label="Nam khóa" value={draft.cohortYear} onChange={(value) => handleDraftChange("cohortYear", value)} />
                      <InputField label="Nam t?t nghi?p" value={draft.graduationYear} onChange={(value) => handleDraftChange("graduationYear", value)} />
                    </div>

                    <div className="space-y-2 rounded-3xl border border-border bg-background p-5">
                      <label className="text-body-sm font-semibold text-foreground">Ti?u s?</label>
                      <Textarea
                        rows={5}
                        maxLength={1000}
                        value={draft.bio}
                        onChange={(event) => handleDraftChange("bio", event.target.value)}
                        className="border-border bg-card"
                        placeholder="Chia s? câu chuy?n, m?i quan tâm và cách m?i ngu?i có th? k?t n?i v?i b?n."
                      />
                    </div>

                    <div className="rounded-3xl border border-border bg-background p-5">
                      <div className="mb-4 flex items-center gap-2 text-foreground">
                        <Link2 className="h-4 w-4 text-primary" aria-hidden="true" />
                        <h4 className="text-body-sm font-bold">Liên k?t m?ng xã h?i</h4>
                      </div>
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {socialFields.map((field) => (
                          <InputField
                            key={field.key}
                            label={field.label}
                            value={draft[field.key]}
                            onChange={(value) => handleDraftChange(field.key, value)}
                            placeholder="https://..."
                          />
                        ))}
                      </div>
                    </div>

                    <Button
                      type="submit"
                      disabled={isSavingProfile}
                      className="rounded-xl"
                    >
                      {isSavingProfile ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
                      {profileId ? "Luu h? so" : "T?o h? so"}
                    </Button>
                  </form>
                </m.div>
              )}

              {activeTab === "privacy" && (
                <m.div key="privacy" {...slidePreset} className="space-y-6">
                  <div className="space-y-2">
                    <h3 className="text-h3 font-bold tracking-title text-foreground">Cài d?t riêng tu</h3>
                    <p className="max-w-3xl text-body-sm leading-relaxed text-muted-foreground">
                      Quy?t d?nh nh?ng d? li?u nào c?a b?n s? hi?n th? cho c?ng d?ng.
                    </p>
                  </div>

                  <div className="space-y-4 rounded-3xl border border-border bg-background p-5">
                    <div className="space-y-1.5">
                      <label className="text-body-sm font-semibold text-foreground">M?c hi?n th? h? so</label>
                      <NativeSelect
                        value={privacy.profileVisibility}
                        onChange={(event) =>
                          setPrivacy((current) => ({
                            ...current,
                            profileVisibility: event.target.value as ScholarProfilePrivacy["profileVisibility"],
                          }))
                        }
                        className="border-border bg-card"
                      >
                        <option value="PUBLIC">Công khai</option>
                        <option value="SCHOLARS_ONLY">Ch? h?c gi?</option>
                        <option value="PRIVATE">Riêng tu</option>
                      </NativeSelect>
                    </div>

                    {[
                      { key: "showEmail" as const, title: "Hi?n th? email", description: "Cho phép ngu?i khác nhìn th?y email liên h? c?a b?n." },
                      { key: "showPhoneNumber" as const, title: "Hi?n th? s? di?n tho?i", description: "Cho phép ngu?i có quy?n xem h? so th?y s? di?n tho?i c?a b?n." },
                      { key: "showDateOfBirth" as const, title: "Hi?n th? ngày sinh", description: "Hi?n th? ngày sinh trong chi ti?t h? so." },
                      { key: "showSocialLinks" as const, title: "Hi?n th? liên k?t xã h?i", description: "Hi?n th? LinkedIn, GitHub, Facebook và website c?a b?n." },
                    ].map((item) => {
                      const enabled = privacy[item.key];
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => setPrivacy((current) => ({ ...current, [item.key]: !current[item.key] }))}
                          className="flex w-full items-center justify-between rounded-2xl border border-border bg-card px-4 py-4 text-left transition-colors hover:bg-primary-soft/45 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/70"
                        >
                          <div className="space-y-1">
                            <p className="text-body-sm font-semibold text-foreground">{item.title}</p>
                            <p className="text-caption text-muted-foreground">{item.description}</p>
                          </div>
                          <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-caption font-bold ${enabled ? "bg-primary-soft text-primary" : "bg-muted text-muted-foreground"}`}>
                            {enabled ? <Eye className="h-3.5 w-3.5" aria-hidden="true" /> : <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />}
                            {enabled ? "Hi?n th?" : "?n"}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <Button
                    type="button"
                    onClick={() => {
                      void handlePrivacySave();
                    }}
                    disabled={isSavingPrivacy}
                    className="rounded-2xl"
                  >
                    {isSavingPrivacy ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
                    Luu cài d?t riêng tu
                  </Button>
                </m.div>
              )}

              {activeTab === "verification" && (
                <m.div key="verification" {...slidePreset} className="space-y-6">
                  <div className="space-y-2">
                    <h3 className="text-h3 font-bold tracking-title text-foreground">Tr?ng thái xác minh</h3>
                    <p className="max-w-3xl text-body-sm leading-relaxed text-muted-foreground">
                      Theo dõi m?c s?n sàng c?a h? so tru?c khi ban t? ch?c xem xét c?p huy hi?u h?c gi?.
                    </p>
                  </div>

                  <div className="rounded-4xl border border-border bg-background p-6">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                      <div className="space-y-4">
                        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-caption font-bold uppercase tracking-eyebrow text-primary shadow-sm">
                          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                          {summary.badge}
                        </span>
                        <div>
                          <h4 className="text-h4 font-bold text-foreground">{summary.title}</h4>
                          <p className="mt-2 max-w-xl text-body-sm leading-relaxed text-muted-foreground">{summary.description}</p>
                        </div>
                      </div>

                      <div className="w-full max-w-sm rounded-3xl border border-border bg-card p-5 shadow-sm">
                        <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">M?c s?n sàng</p>
                        <div className="mt-3 flex items-end justify-between gap-4">
                          <div>
                            <p className="text-h2 font-bold tracking-title text-foreground">{readinessPercent}%</p>
                            <p className="mt-1 text-body-sm text-muted-foreground">{readinessCount}/{verificationChecklist.length} tín hi?u dã s?n sàng</p>
                          </div>
                          <div className={`rounded-full px-3 py-1 text-caption font-bold ${verification.verified ? "bg-primary-soft text-primary" : verification.status === "REJECTED" ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground"}`}>
                            {getVerificationStatusLabel(verification.status)}
                          </div>
                        </div>
                        <div className="mt-4 h-3 overflow-hidden rounded-full bg-muted">
                          <div className="h-full rounded-full bg-primary" style={{ width: `${readinessPercent}%` }} />
                        </div>
                        <p className="mt-4 text-body-sm text-muted-foreground">Xác minh lúc: {formatDate(verification.verifiedAt)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {verificationChecklist.map((item) => (
                      <div key={item.label} className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm">
                        <div className={`rounded-2xl p-2 ${item.complete ? "bg-primary-soft text-primary" : "bg-muted text-muted-foreground"}`}>
                          {item.complete ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : <ShieldAlert className="h-4 w-4" aria-hidden="true" />}
                        </div>
                        <div>
                          <p className="text-body-sm font-semibold text-foreground">{item.label}</p>
                          <p className="mt-1 text-body-sm text-muted-foreground">{item.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <ActionCard
                      title="Hoàn thi?n h? so"
                      description="B? sung ti?u s?, tru?ng h?c và chuyên ngành d? tang d? tin c?y."
                      onClick={() => setActiveTab("profile")}
                    />
                    <ActionCard
                      title="Rà soát riêng tu"
                      description="Ki?m tra nh?ng tín hi?u nào nên hi?n th? d? h? tr? xác minh."
                      onClick={() => setActiveTab("privacy")}
                    />
                    <a
                      href={`mailto:${siteConfig.contact.email}?subject=Ho%20tro%20xac%20minh%20hoc%20gia`}
                      className="md:col-span-2 flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-4 transition-colors hover:bg-primary-soft"
                    >
                      <div>
                        <p className="text-body-sm font-semibold text-foreground">Liên h? ban t? ch?c</p>
                        <p className="mt-1 text-caption text-muted-foreground">Trao d?i khi tr?ng thái xác minh c?n du?c làm rõ ho?c xem xét l?i.</p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-primary" aria-hidden="true" />
                    </a>
                  </div>
                </m.div>
              )}

              {activeTab === "notifications" && (
                <m.div key="notifications" {...slidePreset} className="space-y-6">
                  <div className="space-y-2">
                    <h3 className="text-h3 font-bold tracking-title text-foreground">Thông báo cá nhân</h3>
                    <p className="max-w-3xl text-body-sm leading-relaxed text-muted-foreground">
                      Khu v?c này t?m th?i hi?n th? các hu?ng d?n liên quan d?n h? so cho d?n khi module thông báo hoàn ch?nh du?c tích h?p.
                    </p>
                  </div>

                  <div className="space-y-3">
                    {notificationsQuery.isLoading && (
                      <div className="h-24 animate-pulse rounded-2xl bg-primary-soft" />
                    )}
                    {notificationsQuery.error instanceof Error && (
                      <div className="rounded-2xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-body-sm text-destructive">
                        {notificationsQuery.error.message}
                      </div>
                    )}
                    {!notificationsQuery.isLoading && !notificationsQuery.error && notifications.length === 0 && (
                      <div className="rounded-2xl border border-dashed border-border bg-card px-4 py-6 text-center text-body-sm text-muted-foreground">
                        Chua có thông báo.
                      </div>
                    )}
                    {notifications.map((notification) => (
                      <div key={notification.id} className={`rounded-2xl border p-4 ${notification.read ? "border-border bg-card opacity-75" : "border-border bg-primary-soft shadow-sm"}`}>
                        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                          <div className="space-y-1">
                            <p className={`text-body-sm ${notification.read ? "text-muted-foreground" : "font-semibold text-foreground"}`}>{notification.message}</p>
                            <p className="text-caption text-muted-foreground">{notification.createdAt ? new Date(notification.createdAt).toLocaleString("vi-VN") : ""}</p>
                          </div>
                          {!notification.read && (
                            <button
                              type="button"
                              onClick={() => handleNotificationRead(notification.id)}
                              className="text-caption font-bold text-primary hover:underline"
                            >
                              Ðánh d?u dã d?c
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </m.div>
              )}
            </AnimatePresence>
          )}
          </div>
        </section>
      </div>
    </div>
  );
}

function InputField({
  label,
  value,
  onChange,
  placeholder = "",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-body-sm font-semibold text-foreground">{label}</label>
      <Input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="border-border bg-card"
      />
    </div>
  );
}

function formatProfileFileSize(sizeBytes: number) {
  if (sizeBytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(sizeBytes / 1024))} KB`;
  }
  return `${(sizeBytes / 1024 / 1024).toFixed(1)} MB`;
}

function ActionCard({
  title,
  description,
  onClick,
}: {
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-4 text-left transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/70"
    >
      <div>
        <p className="text-body-sm font-semibold text-foreground">{title}</p>
        <p className="mt-1 text-caption text-muted-foreground">{description}</p>
      </div>
      <ArrowRight className="h-4 w-4 text-primary" aria-hidden="true" />
    </button>
  );
}
