"use client";

import { useEffect, useMemo, useState, useRef, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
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
import {
  useMarkNotificationRead,
  useMyNotifications,
} from "@/features/notifications/hooks/useNotificationQueries";
import { siteConfig } from "@/config/site";
import { AppImage } from "@/shared/components/AppImage";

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
      badge: "Đã xác minh",
      title: "Hồ sơ của bạn đã được xác minh",
      description: "Huy hiệu học giả đang hiển thị trên hồ sơ và các bề mặt cộng đồng liên quan.",
    };
  }

  if (verification.status === "REJECTED") {
    return {
      badge: "Cần xem lại",
      title: "Hồ sơ cần được duyệt lại",
      description: "Bạn vẫn dùng hồ sơ bình thường, nhưng huy hiệu xác minh chưa được phê duyệt.",
    };
  }

  return {
    badge: "Đang chờ duyệt",
    title: "Xác minh đang được xử lý",
    description: "Ban tổ chức đang xem xét tín hiệu hồ sơ và thông tin học giả của bạn.",
  };
}

function getVerificationStatusLabel(status: ScholarVerification["status"]) {
  switch (status) {
    case "VERIFIED":
      return "Đã xác minh";
    case "REJECTED":
      return "Bị từ chối";
    case "PENDING":
      return "Đang chờ duyệt";
    default:
      return status;
  }
}

function getVisibilityLabel(value: ScholarProfilePrivacy["profileVisibility"]) {
  switch (value) {
    case "PUBLIC":
      return "Công khai";
    case "SCHOLARS_ONLY":
      return "Chỉ học giả";
    case "PRIVATE":
      return "Riêng tư";
    default:
      return value;
  }
}

function formatDate(value: string | null) {
  if (!value) {
    return "Chưa có dữ liệu";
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
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingPrivacy, setIsSavingPrivacy] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const onUpdateUserRef = useRef(onUpdateUser);
  const userRef = useRef(user);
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
            message: error instanceof ApiClientError ? error.message : "Hiện không thể tải hồ sơ của bạn.",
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

  const summary = useMemo(() => getVerificationContent(verification), [verification]);
  const notifications = notificationsQuery.data?.content ?? [];
  const unreadCount = notifications.filter((item) => !item.read).length;
  const authSession = useMemo(() => getStoredAuthSession(), []);
  const isEmailVerified = authSession?.user.emailVerified ?? false;

  const verificationChecklist = useMemo(
    () => [
      {
        label: "Họ tên chính thức",
        complete: Boolean(draft.fullName.trim()),
        description: "Sử dụng tên thật để ban tổ chức dễ nhận diện.",
      },
      {
        label: "Tiêu đề và tiểu sử",
        complete: Boolean(draft.headline.trim() && draft.bio.trim()),
        description: "Một hồ sơ đầy đủ giúp người duyệt có thêm bối cảnh.",
      },
      {
        label: "Trường học và chuyên ngành",
        complete: Boolean(draft.university.trim() && draft.major.trim()),
        description: "Thông tin học tập là tín hiệu tin cậy quan trọng trên bản đồ.",
      },
      {
        label: "Ảnh đại diện",
        complete: Boolean((avatarPreview || user.avatar).trim()),
        description: "Ảnh đại diện giúp cộng đồng nhận ra bạn nhanh hơn.",
      },
      {
        label: "Email đã xác minh",
        complete: isEmailVerified,
        description: "Xác minh email hỗ trợ bảo vệ huy hiệu và khả năng khôi phục tài khoản.",
      },
    ],
    [avatarPreview, draft.bio, draft.fullName, draft.headline, draft.major, draft.university, isEmailVerified, user.avatar],
  );

  const readinessCount = verificationChecklist.filter((item) => item.complete).length;
  const readinessPercent = Math.round((readinessCount / verificationChecklist.length) * 100);

  const socialFields: Array<{ key: keyof ScholarProfileDraft; label: string }> = [
    { key: "linkedinUrl", label: "Liên kết LinkedIn" },
    { key: "githubUrl", label: "Liên kết GitHub" },
    { key: "facebookUrl", label: "Liên kết Facebook" },
    { key: "websiteUrl", label: "Trang web cá nhân" },
  ];

  const applyProfile = (profile: Awaited<ReturnType<typeof getMyScholarProfile>>) => {
    if (!profile) {
      return;
    }

    setProfileId(profile.id);
    setDraft(buildDraftFromProfile(profile));
    setPrivacy(profile.privacy);
    setVerification(profile.verification);
    setAvatarPreview(profile.avatarUrl || user.avatar);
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
      setFeedback({ tone: "error", message: "Họ và tên là bắt buộc." });
      return;
    }

    if (hasInvalidYearRange()) {
      setFeedback({ tone: "error", message: "Năm tốt nghiệp phải lớn hơn hoặc bằng năm khóa." });
      return;
    }

    setIsSavingProfile(true);

    try {
      const savedProfile = await saveMyScholarProfile(draft, profileId);
      applyProfile(savedProfile);
      setFeedback({
        tone: "success",
        message: profileId ? "Cập nhật hồ sơ thành công." : "Tạo hồ sơ thành công.",
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message: error instanceof ApiClientError ? error.message : "Hiện không thể lưu hồ sơ của bạn.",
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
      setFeedback({ tone: "success", message: "Cập nhật cài đặt riêng tư thành công." });
    } catch (error) {
      setFeedback({
        tone: "error",
        message: error instanceof ApiClientError ? error.message : "Hiện không thể lưu cài đặt riêng tư.",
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
      setFeedback({ tone: "error", message: "Cần nhập họ và tên trước khi tải ảnh đại diện." });
      return;
    }

    if (hasInvalidYearRange()) {
      setFeedback({ tone: "error", message: "Hãy sửa năm khóa và năm tốt nghiệp trước khi tải ảnh đại diện." });
      return;
    }

    setSelectedAvatarName(file.name);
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
          ? "Đã tạo hồ sơ và tải ảnh đại diện thành công."
          : "Tải ảnh đại diện thành công.",
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message: error instanceof ApiClientError ? error.message : "Hiện không thể tải ảnh đại diện.",
      });
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleAvatarUploadKeyDown = (event: KeyboardEvent<HTMLLabelElement>) => {
    if (event.key !== "Enter" && event.key !== " ") {
      return;
    }

    event.preventDefault();
    document.getElementById("profile-avatar-upload")?.click();
  };

  const handleNotificationRead = (notificationId: string) => {
    void markNotificationReadMutation.mutateAsync(notificationId);
  };

  const tabs: Array<{ id: ProfileTab; label: string; icon: typeof User }> = [
    { id: "profile", label: "Hồ sơ", icon: User },
    { id: "privacy", label: "Riêng tư", icon: Lock },
    { id: "verification", label: "Xác minh", icon: ShieldCheck },
    { id: "notifications", label: "Thông báo", icon: Bell },
  ];

  return (
    <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-8 lg:grid-cols-12">
      <aside className="space-y-6 lg:col-span-4">
        <div className="overflow-hidden rounded-[30px] border border-gray-100 bg-white shadow-sm">
          <div className="h-28 bg-[radial-gradient(circle_at_top_left,_rgba(1,77,45,0.85),_rgba(16,185,129,0.45),_rgba(250,249,246,0.95))]" />
          <div className="-mt-12 px-6 pb-6">
            <div className="flex items-end justify-between gap-4">
              <div className="relative">
                <AppImage
                  src={avatarPreview || user.avatar}
                  alt={user.name}
                  width={96}
                  height={96}
                  referrerPolicy="no-referrer"
                  className="h-24 w-24 rounded-[24px] object-cover shadow-lg ring-4 ring-white"
                />
                <label
                  htmlFor="profile-avatar-upload"
                  aria-label={isUploadingAvatar ? "Đang tải ảnh đại diện" : "Tải ảnh đại diện"}
                  title={isUploadingAvatar ? "Đang tải ảnh đại diện" : "Tải ảnh đại diện"}
                  tabIndex={0}
                  onKeyDown={handleAvatarUploadKeyDown}
                  className={`absolute -bottom-2 -right-2 inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white bg-[#014D2D] text-white shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-100 ${isUploadingAvatar ? "cursor-wait" : "cursor-pointer hover:bg-[#0A5C36]"}`}
                >
                  {isUploadingAvatar ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                </label>
                <input
                  id="profile-avatar-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarUpload}
                />
              </div>

              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-700">
                <Sparkles className="h-3.5 w-3.5" />
                {profileId ? "Đã kết nối" : "Chưa tạo hồ sơ"}
              </span>
            </div>

            <div className="mt-5 rounded-2xl border border-emerald-100 bg-emerald-50/80 px-4 py-3 text-sm text-emerald-900">
              <p className="text-xs font-bold uppercase tracking-[0.18em]">Ảnh đại diện</p>
              <p className="mt-2">JPG, PNG hoặc WEBP tối đa {(AVATAR_MAX_SIZE_BYTES / (1024 * 1024)).toFixed(0)} MB.</p>
              {selectedAvatarName && <p className="mt-2 font-semibold">Tệp đã chọn: {selectedAvatarName}</p>}
            </div>

            <div className="mt-5 space-y-2">
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-bold tracking-tight text-gray-900">{draft.fullName || user.name}</h2>
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${verification.verified ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-600"}`}>
                  {summary.badge}
                </span>
              </div>
              <p className="text-sm text-gray-500">
                {draft.headline || "Hãy thêm một tiêu đề ngắn để mọi người hiểu nhanh định hướng của bạn."}
              </p>
              <div className="space-y-2 pt-2 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-emerald-600" />
                  <span>{user.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-emerald-600" />
                  <span>{draft.university || user.school || "Chưa thêm trường học"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-emerald-600" />
                  <span>{getVisibilityLabel(privacy.profileVisibility)}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-2 border-t border-gray-100 pt-4">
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
                    className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-sm font-semibold transition-colors ${activeTab === tab.id ? "border border-[#014D2D]/10 bg-[#014D2D]/5 text-[#014D2D]" : "border border-transparent text-gray-600 hover:bg-slate-50"}`}
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="h-4 w-4" />
                      {tab.label}
                    </span>
                    {tab.id === "notifications" && unreadCount > 0 && (
                      <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 border-t border-gray-100 pt-4">
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700 transition-colors hover:bg-rose-100"
              >
                <LogOut className="h-4 w-4" />
                Đăng xuất
              </button>
            </div>
          </div>
        </div>
      </aside>

      <section className="lg:col-span-8">
        <div className="min-h-[680px] rounded-[32px] border border-gray-100 bg-white p-6 shadow-sm md:p-8">
          {feedback && (
            <div className={`mb-6 rounded-2xl border px-4 py-3 text-sm ${feedback.tone === "error" ? "border-rose-200 bg-rose-50 text-rose-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"}`}>
              {feedback.message}
            </div>
          )}

          {isLoading ? (
            <div className="flex min-h-[520px] items-center justify-center">
              <div className="flex items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 px-5 py-4 text-sm font-semibold text-emerald-800">
                <LoaderCircle className="h-5 w-5 animate-spin" />
                Đang tải hồ sơ học giả...
              </div>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {activeTab === "profile" && (
                <motion.div key="profile" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
                  <div className="space-y-2">
                    <h3 className="text-2xl font-bold tracking-tight text-gray-900">Thông tin hồ sơ</h3>
                    <p className="max-w-3xl text-sm leading-relaxed text-gray-500">
                      Cập nhật hồ sơ học giả để thể hiện rõ định hướng, nền tảng học tập và cách cộng đồng có thể kết nối với bạn.
                    </p>
                  </div>

                  <form onSubmit={handleProfileSave} className="space-y-6">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <InputField label="Họ và tên *" value={draft.fullName} onChange={(value) => handleDraftChange("fullName", value)} />
                      <InputField label="Tên hiển thị" value={draft.displayName} onChange={(value) => handleDraftChange("displayName", value)} />
                      <InputField label="Tiêu đề ngắn" value={draft.headline} onChange={(value) => handleDraftChange("headline", value)} />
                      <InputField label="Số điện thoại" value={draft.phoneNumber} onChange={(value) => handleDraftChange("phoneNumber", value)} />
                      <InputField label="Trường học" value={draft.university} onChange={(value) => handleDraftChange("university", value)} />
                      <InputField label="Chuyên ngành" value={draft.major} onChange={(value) => handleDraftChange("major", value)} />
                      <InputField label="Năm khóa" value={draft.cohortYear} onChange={(value) => handleDraftChange("cohortYear", value)} />
                      <InputField label="Năm tốt nghiệp" value={draft.graduationYear} onChange={(value) => handleDraftChange("graduationYear", value)} />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">Tiểu sử</label>
                      <textarea
                        rows={5}
                        maxLength={1000}
                        value={draft.bio}
                        onChange={(event) => handleDraftChange("bio", event.target.value)}
                        className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none"
                        placeholder="Chia sẻ câu chuyện, mối quan tâm và cách mọi người có thể kết nối với bạn."
                      />
                    </div>

                    <div className="rounded-[28px] border border-gray-100 bg-[#FAF9F6] p-5">
                      <div className="mb-4 flex items-center gap-2 text-gray-900">
                        <Link2 className="h-4 w-4 text-emerald-600" />
                        <h4 className="text-sm font-bold uppercase tracking-[0.18em]">Liên kết mạng xã hội</h4>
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

                    <button
                      type="submit"
                      disabled={isSavingProfile}
                      className="inline-flex items-center gap-2 rounded-2xl bg-[#014D2D] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#0A5C36] disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {isSavingProfile ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                      {profileId ? "Lưu hồ sơ" : "Tạo hồ sơ"}
                    </button>
                  </form>
                </motion.div>
              )}

              {activeTab === "privacy" && (
                <motion.div key="privacy" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
                  <div className="space-y-2">
                    <h3 className="text-2xl font-bold tracking-tight text-gray-900">Cài đặt riêng tư</h3>
                    <p className="max-w-3xl text-sm leading-relaxed text-gray-500">
                      Quyết định những dữ liệu nào của bạn sẽ hiển thị cho cộng đồng.
                    </p>
                  </div>

                  <div className="space-y-4 rounded-[28px] border border-gray-100 bg-[#FAF9F6] p-5">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">Mức hiển thị hồ sơ</label>
                      <select
                        value={privacy.profileVisibility}
                        onChange={(event) =>
                          setPrivacy((current) => ({
                            ...current,
                            profileVisibility: event.target.value as ScholarProfilePrivacy["profileVisibility"],
                          }))
                        }
                        className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none"
                      >
                        <option value="PUBLIC">Công khai</option>
                        <option value="SCHOLARS_ONLY">Chỉ học giả</option>
                        <option value="PRIVATE">Riêng tư</option>
                      </select>
                    </div>

                    {[
                      { key: "showEmail" as const, title: "Hiển thị email", description: "Cho phép người khác nhìn thấy email liên hệ của bạn." },
                      { key: "showPhoneNumber" as const, title: "Hiển thị số điện thoại", description: "Cho phép người có quyền xem hồ sơ thấy số điện thoại của bạn." },
                      { key: "showDateOfBirth" as const, title: "Hiển thị ngày sinh", description: "Hiển thị ngày sinh trong chi tiết hồ sơ." },
                      { key: "showSocialLinks" as const, title: "Hiển thị liên kết xã hội", description: "Hiển thị LinkedIn, GitHub, Facebook và website của bạn." },
                    ].map((item) => {
                      const enabled = privacy[item.key];
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => setPrivacy((current) => ({ ...current, [item.key]: !current[item.key] }))}
                          className="flex w-full items-center justify-between rounded-2xl border border-gray-200 bg-white px-4 py-4 text-left transition-colors hover:border-emerald-200"
                        >
                          <div className="space-y-1">
                            <p className="text-sm font-semibold text-gray-900">{item.title}</p>
                            <p className="text-xs text-gray-500">{item.description}</p>
                          </div>
                          <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${enabled ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                            {enabled ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                            {enabled ? "Hiển thị" : "Ẩn"}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      void handlePrivacySave();
                    }}
                    disabled={isSavingPrivacy}
                    className="inline-flex items-center gap-2 rounded-2xl bg-[#014D2D] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#0A5C36] disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isSavingPrivacy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    Lưu cài đặt riêng tư
                  </button>
                </motion.div>
              )}

              {activeTab === "verification" && (
                <motion.div key="verification" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
                  <div className="space-y-2">
                    <h3 className="text-2xl font-bold tracking-tight text-gray-900">Trạng thái xác minh</h3>
                    <p className="max-w-3xl text-sm leading-relaxed text-gray-500">
                      Theo dõi mức sẵn sàng của hồ sơ trước khi ban tổ chức xem xét cấp huy hiệu học giả.
                    </p>
                  </div>

                  <div className="rounded-[30px] border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-emerald-50 p-6">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                      <div className="space-y-4">
                        <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-amber-700 shadow-sm">
                          <ShieldCheck className="h-4 w-4" />
                          {summary.badge}
                        </span>
                        <div>
                          <h4 className="text-xl font-bold text-gray-900">{summary.title}</h4>
                          <p className="mt-2 max-w-xl text-sm leading-relaxed text-gray-600">{summary.description}</p>
                        </div>
                      </div>

                      <div className="w-full max-w-sm rounded-[26px] border border-white bg-white/85 p-5 shadow-sm">
                        <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">Mức sẵn sàng</p>
                        <div className="mt-3 flex items-end justify-between gap-4">
                          <div>
                            <p className="text-3xl font-extrabold tracking-tight text-gray-900">{readinessPercent}%</p>
                            <p className="mt-1 text-sm text-gray-500">{readinessCount}/{verificationChecklist.length} tín hiệu đã sẵn sàng</p>
                          </div>
                          <div className={`rounded-full px-3 py-1 text-xs font-bold ${verification.verified ? "bg-emerald-100 text-emerald-800" : verification.status === "REJECTED" ? "bg-rose-100 text-rose-700" : "bg-slate-100 text-slate-700"}`}>
                            {getVerificationStatusLabel(verification.status)}
                          </div>
                        </div>
                        <div className="mt-4 h-3 overflow-hidden rounded-full bg-gray-100">
                          <div className="h-full rounded-full bg-[linear-gradient(90deg,#014D2D_0%,#10B981_100%)]" style={{ width: `${readinessPercent}%` }} />
                        </div>
                        <p className="mt-4 text-sm text-gray-500">Xác minh lúc: {formatDate(verification.verifiedAt)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {verificationChecklist.map((item) => (
                      <div key={item.label} className="flex items-start gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                        <div className={`rounded-2xl p-2 ${item.complete ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                          {item.complete ? <CheckCircle2 className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{item.label}</p>
                          <p className="mt-1 text-sm text-gray-500">{item.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <ActionCard
                      title="Hoàn thiện hồ sơ"
                      description="Bổ sung tiểu sử, trường học và chuyên ngành để tăng độ tin cậy."
                      onClick={() => setActiveTab("profile")}
                    />
                    <ActionCard
                      title="Rà soát riêng tư"
                      description="Kiểm tra những tín hiệu nào nên hiển thị để hỗ trợ xác minh."
                      onClick={() => setActiveTab("privacy")}
                    />
                    <a
                      href={`mailto:${siteConfig.contact.email}?subject=Ho%20tro%20xac%20minh%20hoc%20gia`}
                      className="md:col-span-2 flex items-center justify-between rounded-2xl border border-gray-200 bg-[#FAF9F6] px-4 py-4 transition-colors hover:bg-slate-50"
                    >
                      <div>
                        <p className="text-sm font-semibold text-gray-900">Liên hệ ban tổ chức</p>
                        <p className="mt-1 text-xs text-gray-500">Trao đổi khi trạng thái xác minh cần được làm rõ hoặc xem xét lại.</p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-gray-400" />
                    </a>
                  </div>
                </motion.div>
              )}

              {activeTab === "notifications" && (
                <motion.div key="notifications" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
                  <div className="space-y-2">
                    <h3 className="text-2xl font-bold tracking-tight text-gray-900">Thông báo cá nhân</h3>
                    <p className="max-w-3xl text-sm leading-relaxed text-gray-500">
                      Khu vực này tạm thời hiển thị các hướng dẫn liên quan đến hồ sơ cho đến khi module thông báo hoàn chỉnh được tích hợp.
                    </p>
                  </div>

                  <div className="space-y-3">
                    {notificationsQuery.isLoading && (
                      <div className="h-24 animate-pulse rounded-2xl bg-emerald-50" />
                    )}
                    {notificationsQuery.error instanceof Error && (
                      <div className="rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                        {notificationsQuery.error.message}
                      </div>
                    )}
                    {!notificationsQuery.isLoading && !notificationsQuery.error && notifications.length === 0 && (
                      <div className="rounded-2xl border border-dashed border-gray-200 bg-white px-4 py-6 text-center text-sm text-gray-500">
                        Chưa có thông báo.
                      </div>
                    )}
                    {notifications.map((notification) => (
                      <div key={notification.id} className={`rounded-2xl border p-4 ${notification.read ? "border-gray-100 bg-white opacity-75" : "border-[#014D2D]/10 bg-[#014D2D]/5 shadow-sm"}`}>
                        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                          <div className="space-y-1">
                            <p className={`text-sm ${notification.read ? "text-gray-600" : "font-semibold text-gray-900"}`}>{notification.message}</p>
                            <p className="text-[11px] text-gray-400">{notification.createdAt ? new Date(notification.createdAt).toLocaleString("vi-VN") : ""}</p>
                          </div>
                          {!notification.read && (
                            <button
                              type="button"
                              onClick={() => handleNotificationRead(notification.id)}
                              className="text-xs font-bold text-[#014D2D] hover:underline"
                            >
                              Đánh dấu đã đọc
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
      </section>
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
      <label className="text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none"
      />
    </div>
  );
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
      className="flex items-center justify-between rounded-2xl border border-gray-200 bg-[#FAF9F6] px-4 py-4 text-left transition-colors hover:bg-slate-50"
    >
      <div>
        <p className="text-sm font-semibold text-gray-900">{title}</p>
        <p className="mt-1 text-xs text-gray-500">{description}</p>
      </div>
      <ArrowRight className="h-4 w-4 text-gray-400" />
    </button>
  );
}
