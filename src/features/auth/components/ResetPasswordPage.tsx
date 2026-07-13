"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  LoaderCircle,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { ApiClientError, resetPasswordWithToken } from "@/services/auth/authService";

interface PasswordRule {
  id: string;
  label: string;
  satisfied: boolean;
}

function buildPasswordRules(password: string): PasswordRule[] {
  return [
    {
      id: "length",
      label: "Tối thiểu 8 ký tự",
      satisfied: password.length >= 8,
    },
    {
      id: "uppercase",
      label: "Có ít nhất 1 chữ in hoa",
      satisfied: /[A-Z]/.test(password),
    },
    {
      id: "lowercase",
      label: "Có ít nhất 1 chữ thường",
      satisfied: /[a-z]/.test(password),
    },
    {
      id: "number",
      label: "Có ít nhất 1 chữ số",
      satisfied: /\d/.test(password),
    },
    {
      id: "special",
      label: "Có ít nhất 1 ký tự đặc biệt",
      satisfied: /[^A-Za-z0-9]/.test(password),
    },
  ];
}

function getStrengthMeta(score: number, hasPassword: boolean) {
  if (!hasPassword || score === 0) {
    return {
      label: "Chưa nhập",
      tone: "text-gray-500",
      barClassName: "bg-gray-200",
      width: "0%",
    };
  }

  if (score <= 2) {
    return {
      label: "Yếu",
      tone: "text-rose-700",
      barClassName: "bg-rose-500",
      width: "38%",
    };
  }

  if (score <= 4) {
    return {
      label: "Khá",
      tone: "text-amber-700",
      barClassName: "bg-amber-500",
      width: "72%",
    };
  }

  return {
    label: "Mạnh",
    tone: "text-emerald-700",
    barClassName: "bg-emerald-500",
    width: "100%",
  };
}

export function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const token = useMemo(() => searchParams.get("token")?.trim() ?? "", [searchParams]);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const tokenMissing = token.length === 0;
  const passwordRules = useMemo(() => buildPasswordRules(newPassword), [newPassword]);
  const satisfiedRuleCount = passwordRules.filter((rule) => rule.satisfied).length;
  const passwordsMatch =
    newPassword.length > 0 &&
    confirmPassword.length > 0 &&
    newPassword === confirmPassword;
  const showConfirmMismatch =
    confirmPassword.length > 0 && !passwordsMatch;
  const strengthMeta = useMemo(
    () => getStrengthMeta(satisfiedRuleCount, newPassword.length > 0),
    [newPassword.length, satisfiedRuleCount],
  );
  const canSubmit =
    !tokenMissing &&
    passwordsMatch &&
    satisfiedRuleCount === passwordRules.length &&
    !isSubmitting;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (tokenMissing) {
      setErrorMessage("Liên kết đặt lại mật khẩu không còn đầy đủ hoặc đã bị thay đổi.");
      return;
    }

    if (satisfiedRuleCount !== passwordRules.length) {
      setErrorMessage("Mật khẩu mới chưa đáp ứng đầy đủ các yêu cầu bảo mật.");
      return;
    }

    if (!passwordsMatch) {
      setErrorMessage("Mật khẩu xác nhận chưa khớp.");
      return;
    }

    setIsSubmitting(true);

    try {
      await resetPasswordWithToken(token, newPassword);
      setSuccessMessage("Mật khẩu đã được cập nhật thành công. Bạn có thể quay về trang chủ để đăng nhập lại.");
      setNewPassword("");
      setConfirmPassword("");
      setShowNewPassword(false);
      setShowConfirmPassword(false);
    } catch (error) {
      if (error instanceof ApiClientError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("Hiện chưa thể đặt lại mật khẩu. Vui lòng thử lại sau ít phút.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f6f4ee] px-4 py-8 text-gray-800 sm:px-6 lg:px-8 lg:py-12">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.12),_transparent_32%),radial-gradient(circle_at_bottom_right,_rgba(217,119,6,0.10),_transparent_28%)]" />

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="overflow-hidden rounded-[36px] border border-emerald-100/80 bg-[linear-gradient(135deg,#0d1f18_0%,#014d2d_52%,#0f6a40_100%)] p-6 text-white shadow-2xl lg:col-span-7 lg:p-8"
        >
          <div className="flex h-full flex-col justify-between gap-8">
            <div className="space-y-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.15] bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.22em] text-emerald-100">
                <Sparkles className="h-3.5 w-3.5" />
                Khôi phục truy cập an toàn
              </span>

              <div className="space-y-4">
                <h1 className="max-w-2xl text-3xl font-extrabold tracking-tight text-white md:text-5xl md:leading-[1.05]">
                  Tạo mật khẩu mới để tiếp tục quay lại YOU BELONG
                </h1>
                <p className="max-w-2xl text-sm leading-relaxed text-emerald-50/80 md:text-base">
                  Liên kết trong email chỉ dùng một lần và hoạt động trong thời gian ngắn.
                  Hãy đặt một mật khẩu đủ mạnh để bảo vệ tài khoản học giả của bạn.
                </p>
              </div>

              <div className="rounded-[28px] border border-white/10 bg-white/[0.08] p-5 backdrop-blur-sm">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.22em] text-emerald-100/80">
                      Trạng thái liên kết
                    </p>
                    <p className="mt-2 text-lg font-bold text-white">
                      {tokenMissing ? "Thiếu token xác thực" : "Sẵn sàng đặt lại mật khẩu"}
                    </p>
                  </div>
                  <div
                    className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] ${
                      tokenMissing
                        ? "bg-amber-100 text-amber-800"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {tokenMissing ? (
                      <ShieldAlert className="h-3.5 w-3.5" />
                    ) : (
                      <ShieldCheck className="h-3.5 w-3.5" />
                    )}
                    {tokenMissing ? "Cần mở lại email" : "Liên kết hợp lệ"}
                  </div>
                </div>

                <div className="mt-5 grid gap-3 md:grid-cols-2">
                  {[
                    "Luôn mở đúng liên kết được gửi trong email xác minh.",
                    "Sau khi đổi mật khẩu thành công, hãy đăng nhập lại từ trang chủ.",
                    "Không chia sẻ liên kết đặt lại cho người khác.",
                    "Nếu liên kết hết hạn, hãy yêu cầu gửi lại email mới.",
                  ].map((item) => (
                    <div
                      key={item}
                      className="flex items-start gap-3 rounded-2xl border border-white/10 bg-black/10 px-4 py-3"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-300" />
                      <p className="text-sm text-emerald-50/[0.85]">{item}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <MetricCard label="Bảo mật" value="1 lần" helper="Liên kết chỉ dùng một lần" />
              <MetricCard label="Xác minh" value="100%" helper="Thông qua token từ email" />
              <MetricCard label="Khuyến nghị" value="Mạnh" helper="Ưu tiên mật khẩu khó đoán" />
            </div>
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.06 }}
          className="lg:col-span-5"
        >
          <div className="h-full rounded-[32px] border border-white/90 bg-white/[0.95] p-6 shadow-xl backdrop-blur-md sm:p-8">
            {successMessage ? (
              <div className="flex h-full flex-col justify-center space-y-6 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[24px] bg-emerald-50 text-emerald-700 shadow-sm">
                  <ShieldCheck className="h-8 w-8" />
                </div>
                <div className="space-y-3">
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-emerald-700">
                    Thành công
                  </p>
                  <h2 className="text-2xl font-bold tracking-tight text-gray-900">
                    Mật khẩu mới đã sẵn sàng
                  </h2>
                  <p className="text-sm leading-relaxed text-gray-500">
                    {successMessage}
                  </p>
                </div>

                <div className="space-y-3">
                  <Link
                    href="/"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#014D2D] px-4 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#0A5C36]"
                  >
                    Về trang chủ
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <p className="text-xs text-gray-400">
                    Sau khi quay lại, chọn <span className="font-semibold text-gray-600">Đăng nhập</span> để tiếp tục.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-gray-400">
                    Đặt lại mật khẩu
                  </p>
                  <h2 className="text-2xl font-bold tracking-tight text-gray-900">
                    Tạo lại thông tin đăng nhập
                  </h2>
                  <p className="text-sm leading-relaxed text-gray-500">
                    {tokenMissing
                      ? "Liên kết hiện chưa hợp lệ. Hãy mở lại email hoặc yêu cầu gửi lại liên kết đặt lại mật khẩu."
                      : "Mật khẩu mới nên đủ mạnh, dễ nhớ với bạn và khó đoán với người khác."}
                  </p>
                </div>

                <div className="rounded-[26px] border border-gray-100 bg-[#faf9f6] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.18em] text-gray-400">
                        Độ mạnh mật khẩu
                      </p>
                      <p className={`mt-2 text-sm font-bold ${strengthMeta.tone}`}>
                        {strengthMeta.label}
                      </p>
                    </div>
                    <p className="text-xs font-semibold text-gray-500">
                      {satisfiedRuleCount}/{passwordRules.length} tiêu chí
                    </p>
                  </div>
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-200">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${strengthMeta.barClassName}`}
                      style={{ width: strengthMeta.width }}
                    />
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <PasswordField
                    id="new-password"
                    label="Mật khẩu mới"
                    placeholder="Nhập mật khẩu mới"
                    value={newPassword}
                    onChange={setNewPassword}
                    isVisible={showNewPassword}
                    onToggleVisibility={() => setShowNewPassword((current) => !current)}
                  />

                  <PasswordField
                    id="confirm-password"
                    label="Xác nhận mật khẩu"
                    placeholder="Nhập lại mật khẩu mới"
                    value={confirmPassword}
                    onChange={setConfirmPassword}
                    isVisible={showConfirmPassword}
                    onToggleVisibility={() => setShowConfirmPassword((current) => !current)}
                    helperText={
                      showConfirmMismatch
                        ? "Mật khẩu xác nhận chưa trùng khớp."
                        : passwordsMatch
                          ? "Mật khẩu xác nhận đã khớp."
                          : "Nhập lại chính xác mật khẩu mới."
                    }
                    helperTone={
                      showConfirmMismatch
                        ? "text-rose-600"
                        : passwordsMatch
                          ? "text-emerald-600"
                          : "text-gray-400"
                    }
                  />

                  <div className="grid gap-3 rounded-[28px] border border-gray-100 bg-white p-4 sm:grid-cols-2">
                    {passwordRules.map((rule) => (
                      <div key={rule.id} className="flex items-start gap-2.5">
                        <div
                          className={`mt-0.5 flex h-5 w-5 items-center justify-center rounded-full ${
                            rule.satisfied
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-gray-100 text-gray-400"
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        </div>
                        <p
                          className={`text-sm ${
                            rule.satisfied ? "text-gray-700" : "text-gray-500"
                          }`}
                        >
                          {rule.label}
                        </p>
                      </div>
                    ))}
                  </div>

                  {errorMessage && (
                    <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                      {errorMessage}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={!canSubmit}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#014D2D] px-4 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#0A5C36] disabled:cursor-not-allowed disabled:bg-[#014D2D]/55"
                  >
                    {isSubmitting ? (
                      <>
                        <LoaderCircle className="h-4 w-4 animate-spin" />
                        Đang cập nhật mật khẩu...
                      </>
                    ) : (
                      <>
                        Lưu mật khẩu mới
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </form>

                <div className="text-center text-xs text-gray-500">
                  <Link href="/" className="font-bold text-[#014D2D] hover:underline">
                    Quay về trang chủ
                  </Link>
                  <p className="mt-2">Nếu cần, bạn có thể yêu cầu gửi lại email đặt lại mật khẩu từ màn hình đăng nhập.</p>
                </div>
              </div>
            )}
          </div>
        </motion.section>
      </div>
    </main>
  );
}

interface MetricCardProps {
  label: string;
  value: string;
  helper: string;
}

function MetricCard({ label, value, helper }: MetricCardProps) {
  return (
    <div className="rounded-[24px] border border-white/10 bg-white/[0.08] p-4 backdrop-blur-sm">
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-100/[0.75]">
        {label}
      </p>
      <p className="mt-3 text-2xl font-extrabold tracking-tight text-white">{value}</p>
      <p className="mt-1 text-sm text-emerald-50/70">{helper}</p>
    </div>
  );
}

interface PasswordFieldProps {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  isVisible: boolean;
  onToggleVisibility: () => void;
  autoComplete?: string;
  helperText?: string;
  helperTone?: string;
}

function PasswordField({
  id,
  label,
  placeholder,
  value,
  onChange,
  isVisible,
  onToggleVisibility,
  autoComplete = "new-password",
  helperText,
  helperTone = "text-gray-400",
}: PasswordFieldProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">
        {label}
      </label>
      <div className="relative">
        <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          id={id}
          type={isVisible ? "text" : "password"}
          required
          minLength={8}
          autoComplete={autoComplete}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="w-full rounded-2xl border border-gray-200 bg-white py-3 pl-11 pr-12 text-sm text-gray-800 outline-none transition focus:border-emerald-300 focus:ring-4 focus:ring-emerald-100"
        />
        <button
          type="button"
          onClick={onToggleVisibility}
          className="absolute right-2 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-100"
          aria-label={isVisible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
          title={isVisible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
        >
          {isVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {helperText ? <p className={`text-[11px] ${helperTone}`}>{helperText}</p> : null}
    </div>
  );
}
