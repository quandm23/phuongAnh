"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { m, useReducedMotion } from "motion/react";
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiClientError, resetPasswordWithToken } from "@/services/auth/authService";
import { cn } from "@/lib/utils";
import { slidePreset, withMotionDelay } from "@/lib/motion";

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
      tone: "text-muted-foreground",
      barClassName: "bg-primary-soft",
      width: "0%",
    };
  }

  if (score <= 2) {
    return {
      label: "Yếu",
      tone: "text-destructive",
      barClassName: "bg-destructive/100",
      width: "38%",
    };
  }

  if (score <= 4) {
    return {
      label: "Khó",
      tone: "text-warning",
      barClassName: "bg-warning/100",
      width: "72%",
    };
  }

  return {
    label: "Mạnh",
    tone: "text-success",
    barClassName: "bg-success/100",
    width: "100%",
  };
}

export function ResetPasswordPage() {
  const shouldReduceMotion = useReducedMotion();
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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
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
      setSuccessMessage("Mật khẩu đã được cập nhật thành công. Bạn có thể quay về trang đăng nhập.");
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
    <main className="relative min-h-screen overflow-hidden bg-background px-4 py-8 text-foreground sm:px-6 lg:px-8 lg:py-12">
      <div className="pointer-events-none absolute left-0 top-0 h-72 w-72 rounded-full bg-secondary-soft/70 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-96 w-96 rounded-full bg-primary-soft/80 blur-3xl" aria-hidden="true" />

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
        <m.section
          {...(shouldReduceMotion ? {} : slidePreset)}
          className="overflow-hidden rounded-hero border border-border bg-card p-6 shadow-card lg:col-span-7 lg:p-6"
        >
          <div className="flex h-full flex-col justify-between gap-8">
            <div className="space-y-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-primary-soft px-4 py-2 text-caption font-bold uppercase tracking-eyebrow text-primary">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Khôi phục truy cập
              </span>

              <div className="space-y-4">
                <h1 className="max-w-2xl text-h2 text-foreground md:text-h1">
                  Tạo mật khẩu mới để tiếp tục quay lại YOU BELONG.
                </h1>
                <p className="max-w-2xl text-body text-muted-foreground">
                  Liên kết trong email chỉ dùng một lần và hoạt động trong thời gian ngắn. Hãy đặt mật khẩu đủ mạnh để bảo vệ tài khoản học giả của bạn.
                </p>
              </div>

              <div className="rounded-4xl border border-border bg-background p-5 shadow-xs">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                      Trạng thái liên kết
                    </p>
                    <p className="mt-2 text-body-lg font-bold text-foreground">
                      {tokenMissing ? "Thiếu token xác thực" : "Sẵn sàng đặt lại mật khẩu"}
                    </p>
                  </div>
                  <div
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full px-4 py-2 text-caption font-bold uppercase tracking-eyebrow",
                      tokenMissing
                        ? "bg-warning/10 text-warning"
                        : "bg-success/10 text-success",
                    )}
                  >
                    {tokenMissing ? (
                      <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    )}
                    {tokenMissing ? "Cần mở lại email" : "Liên kết hợp lệ"}
                  </div>
                </div>

                <div className="mt-5 grid gap-3 md:grid-cols-2">
                  {[
                    "Mở đúng liên kết được gửi trong email xác minh.",
                    "Không chia sẻ liên kết đặt lại cho người khác.",
                    "Sau khi đổi mật khẩu, hãy đăng nhập lại.",
                    "Nếu liên kết hết hạn, hãy yêu cầu gửi email mới.",
                  ].map((item) => (
                    <div
                      key={item}
                      className="flex items-start gap-3 rounded-2xl border border-border bg-card px-4 py-3"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      <p className="text-body-sm text-muted-foreground">{item}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <MetricCard label="Bảo mật" value="1 lần" helper="Liên kết dùng một lần" />
              <MetricCard label="Xác minh" value="Email" helper="Thông qua token bảo mật" />
              <MetricCard label="Gợi ý" value="Mạnh" helper="Ưu tiên mật khẩu khó đoán" />
            </div>
          </div>
        </m.section>

        <m.section
          {...(shouldReduceMotion ? {} : withMotionDelay(slidePreset, 0.05))}
          className="lg:col-span-5"
        >
          <div className="h-full rounded-hero border border-border bg-card p-6 shadow-card sm:p-6">
            {successMessage ? (
              <div className="flex h-full flex-col justify-center space-y-6 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-success/10 text-success shadow-xs">
                  <ShieldCheck className="h-8 w-8" aria-hidden="true" />
                </div>
                <div className="space-y-3">
                  <p className="text-caption font-bold uppercase tracking-eyebrow text-success">
                    Thành công
                  </p>
                  <h2 className="text-h3 text-foreground">
                    Mật khẩu mới đã sẵn sàng
                  </h2>
                  <p className="text-body-sm text-muted-foreground">
                    {successMessage}
                  </p>
                </div>

                <Link
                  href="/auth/login"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-body-sm font-semibold text-primary-foreground shadow-card transition hover:bg-primary-hover active:bg-primary-active focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/35"
                >
                  Đăng nhập lại
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="space-y-2">
                  <p className="text-caption font-bold uppercase tracking-eyebrow text-primary">
                    Đặt lại mật khẩu
                  </p>
                  <h2 className="text-h3 text-foreground">
                    Tạo lại thông tin đăng nhập
                  </h2>
                  <p className="text-body-sm text-muted-foreground">
                    {tokenMissing
                      ? "Liên kết hiện chưa hợp lệ. Hãy mở lại email hoặc yêu cầu gửi lại liên kết đặt lại mật khẩu."
                      : "Mật khẩu mới nên đủ mạnh, dễ nhớ với bạn và khó đoán với người khác."}
                  </p>
                </div>

                <div className="rounded-3xl border border-border bg-background p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                        Độ mạnh mật khẩu
                      </p>
                      <p className={cn("mt-2 text-body-sm font-bold", strengthMeta.tone)}>
                        {strengthMeta.label}
                      </p>
                    </div>
                    <p className="text-caption font-bold text-muted-foreground">
                      {satisfiedRuleCount}/{passwordRules.length} tiêu chí
                    </p>
                  </div>
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-primary-soft">
                    <div
                      className={cn("h-full rounded-full transition-all duration-normal", strengthMeta.barClassName)}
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
                        ? "text-destructive"
                        : passwordsMatch
                          ? "text-success"
                          : "text-muted-foreground"
                    }
                  />

                  <div className="grid gap-3 rounded-3xl border border-border bg-card p-4 sm:grid-cols-2">
                    {passwordRules.map((rule) => (
                      <div key={rule.id} className="flex items-start gap-2.5">
                        <div
                          className={cn(
                            "mt-0.5 flex h-5 w-5 items-center justify-center rounded-full",
                            rule.satisfied
                              ? "bg-success/10 text-success"
                              : "bg-primary-soft text-muted-foreground",
                          )}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </div>
                        <p className={cn("text-body-sm", rule.satisfied ? "text-foreground" : "text-muted-foreground")}>
                          {rule.label}
                        </p>
                      </div>
                    ))}
                  </div>

                  {errorMessage && (
                    <div className="rounded-2xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-body-sm font-semibold text-destructive" role="alert">
                      {errorMessage}
                    </div>
                  )}

                  <Button
                    type="submit"
                    disabled={!canSubmit}
                    size="lg"
                    className="h-[52px] w-full rounded-xl text-body"
                  >
                    {isSubmitting ? (
                      <>
                        <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
                        Đang cập nhật...
                      </>
                    ) : (
                      <>
                        Lưu mật khẩu mới
                        <ArrowRight className="h-5 w-5" aria-hidden="true" />
                      </>
                    )}
                  </Button>
                </form>

                <div className="text-center text-caption text-muted-foreground">
                  <Link href="/auth/login" className="font-bold text-primary hover:underline">
                    Quay lại đăng nhập
                  </Link>
                </div>
              </div>
            )}
          </div>
        </m.section>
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
    <div className="rounded-2xl border border-border bg-background p-4 shadow-xs">
      <p className="text-caption uppercase tracking-eyebrow text-muted-foreground">
        {label}
      </p>
      <p className="mt-3 text-h3 font-bold tracking-title text-primary">{value}</p>
      <p className="mt-1 text-body-sm text-muted-foreground">{helper}</p>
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
  helperTone = "text-muted-foreground",
}: PasswordFieldProps) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-body-sm font-bold text-foreground">
        {label}
      </label>
      <div className="relative">
        <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-primary" aria-hidden="true" />
        <Input
          id={id}
          type={isVisible ? "text" : "password"}
          required
          minLength={8}
          autoComplete={autoComplete}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="border-border bg-card pl-11 pr-12 font-semibold placeholder:text-muted-foreground/70"
        />
        <button
          type="button"
          onClick={onToggleVisibility}
          className="absolute right-1.5 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-primary-soft hover:text-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/35"
          aria-label={isVisible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
          title={isVisible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
        >
          {isVisible ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>
      {helperText ? <p className={cn("text-caption font-semibold", helperTone)}>{helperText}</p> : null}
    </div>
  );
}
