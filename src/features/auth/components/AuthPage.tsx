"use client";

import { m, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  KeyRound,
  LoaderCircle,
  Lock,
  Mail,
  MapPin,
  Radio,
  ShieldCheck,
  Sparkles,
  Star,
  User,
} from "lucide-react";
import type { FormEvent, ReactNode } from "react";
import { useState } from "react";
import type { Scholar } from "@/types/app";
import {
  ApiClientError,
  getGoogleLoginUrl,
  loginWithPassword,
  registerWithPassword,
  requestPasswordReset,
} from "@/services/auth/authService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import {
  AuthContinueButton,
  AuthFormPanel,
  AuthIntroPanel,
  AuthMobileHeader,
  AuthMobileStepper,
} from "@/features/auth/components/AuthMobileFlow";
import { cn } from "@/lib/utils";
import { slidePreset, withMotionDelay } from "@/lib/motion";

interface AuthPageProps {
  onLogin: (user: Scholar) => void;
  scholars: Scholar[];
}

const PROVINCES = ["Hà Nội", "TP. Hồ Chí Minh", "Đà Nẵng", "Cần Thơ", "Bình Dương"];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type MobileStep = "intro" | "form";

export function AuthPage({ onLogin, scholars }: AuthPageProps) {
  const shouldReduceMotion = useReducedMotion();
  const [mobileStep, setMobileStep] = useState<MobileStep>("intro");
  const [isLogin, setIsLogin] = useState(true);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [province, setProvince] = useState("Hà Nội");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const normalizedEmail = email.trim();
  const isEmailValid = EMAIL_PATTERN.test(normalizedEmail);
  const isNameValid = name.trim().length >= 2;
  const hasPassword = password.length > 0;
  const isRegisterPasswordValid = password.length >= 8;
  const canSubmit =
    !isSubmitting &&
    (isForgotPassword
      ? isEmailValid
      : isLogin
        ? isEmailValid && hasPassword
        : isNameValid && isEmailValid && isRegisterPasswordValid);

  const handleAuthSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!canSubmit) {
      setErrorMessage("Vui lòng kiểm tra lại các thông tin được đánh dấu trước khi tiếp tục.");
      return;
    }

    setIsSubmitting(true);

    try {
      if (isForgotPassword) {
        await requestPasswordReset(email.trim());
        setSuccessMessage("Nếu tài khoản hợp lệ, email đặt lại mật khẩu đã được gửi.");
      } else if (isLogin) {
        const fallbackScholar = scholars.find(
          (scholar) => scholar.email.toLowerCase() === email.trim().toLowerCase(),
        );
        const authenticatedScholar = await loginWithPassword(
          email.trim(),
          password,
          fallbackScholar,
        );
        onLogin(authenticatedScholar);
      } else {
        const result = await registerWithPassword(name.trim(), email.trim(), password);
        setSuccessMessage(
          result.verificationEmailRequested
            ? "Tài khoản đã được tạo. Vui lòng xác minh email trước khi đăng nhập."
            : "Tài khoản đã được tạo, nhưng email xác minh chưa thể gửi tự động lúc này.",
        );
        setIsLogin(true);
        setMobileStep("intro");
        setPassword("");
      }
    } catch (error) {
      if (error instanceof ApiClientError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("Hiện không thể hoàn tất yêu cầu này.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetMode = () => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setPassword("");
  };

  const handleSwitchMode = (nextIsLogin: boolean) => {
    resetMode();
    setIsForgotPassword(false);
    setIsLogin(nextIsLogin);
    setMobileStep("intro");
  };

  const handleForgotPassword = () => {
    resetMode();
    setIsForgotPassword(true);
    setMobileStep("form");
  };

  const handleBackToLogin = () => {
    resetMode();
    setIsForgotPassword(false);
    setIsLogin(true);
    setMobileStep("form");
  };

  const title = isForgotPassword
    ? "Khôi phục mật khẩu"
    : isLogin
      ? "Chào mừng bạn quay lại"
      : "Tạo tài khoản học giả";

  const description = isForgotPassword
    ? "Nhập email để nhận liên kết đặt lại mật khẩu an toàn."
    : isLogin
      ? "Đăng nhập để tiếp tục xây dựng hồ sơ, đặt dấu ấn và kết nối cùng cộng đồng."
      : "Bắt đầu hành trình YOU BELONG bằng tài khoản thành viên chính thức.";

  const submitLabel = isForgotPassword
    ? "Gửi liên kết đặt lại"
    : isLogin
      ? "Đăng nhập"
      : "Tạo tài khoản";

  const heroSteps = isLogin
    ? ["Đăng nhập tài khoản", "Hoàn thiện hồ sơ", "Kết nối cộng đồng"]
    : ["Tạo tài khoản", "Xác minh email", "Hoàn thiện hồ sơ"];

  const renderIntroContent = () => (
    <div className="flex h-full flex-col justify-between gap-6">
      <div className="space-y-5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <Star className="h-5 w-5 fill-primary" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold text-foreground">YOU BELONG</p>
            <p className="text-xs font-semibold text-primary">Tinh Hoa Map</p>
          </div>
        </div>

        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-primary-soft px-3 py-1.5 text-xs font-semibold text-primary">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          {isLogin ? "Cộng đồng học giả" : "Bắt đầu hành trình"}
        </span>

        <div className="space-y-3">
          <h1 className="max-w-2xl text-3xl font-semibold leading-tight tracking-tight text-foreground md:text-h1">
            Một nơi sáng để bạn thuộc về.
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-body">
            Tạo hồ sơ, xuất hiện trên Tinh Hoa Map, tham gia sự kiện và lắng nghe YOU RADIO cùng những người bạn chung khát vọng.
          </p>
        </div>

        <div className="relative min-h-[200px] overflow-hidden rounded-3xl border border-border bg-background p-4 shadow-xs">
          <div className="absolute right-6 top-6 h-24 w-24 rounded-full bg-secondary-soft blur-2xl" aria-hidden="true" />
          <div className="absolute bottom-4 left-8 h-20 w-20 rounded-full bg-primary-soft blur-2xl" aria-hidden="true" />
          <div className="relative grid gap-4 sm:grid-cols-[0.9fr_1.1fr] sm:items-center">
            <div className="mx-auto flex h-40 w-40 items-center justify-center rounded-3xl border border-border bg-card shadow-card">
              <div className="relative h-24 w-24 rounded-full border border-border bg-card shadow-card">
                <span className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary shadow-card" />
                <span className="absolute left-5 top-7 h-3 w-3 rounded-full bg-secondary" />
                <span className="absolute bottom-7 right-5 h-3 w-3 rounded-full bg-primary/20" />
                <span className="absolute right-8 top-4 h-2.5 w-2.5 rounded-full bg-success/20" />
                <Radio className="absolute bottom-4 left-1/2 h-7 w-7 -translate-x-1/2 text-primary" aria-hidden="true" />
              </div>
            </div>
            <div className="space-y-2.5">
              {heroSteps.map((step, index) => (
                <div key={step} className="flex items-center gap-3 rounded-2xl border border-border bg-card px-3 py-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-primary-soft text-xs font-semibold text-primary">
                    {index + 1}
                  </span>
                  <span className="text-sm font-semibold text-foreground">{step}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-3">
        {[
          ["Bảo mật", "JWT + email"],
          ["Cộng đồng", "Tinh Hoa Map"],
          ["Kết nối", "Sự kiện + Radio"],
        ].map(([label, value]) => (
          <div key={label} className="group flex items-center justify-between gap-3 rounded-2xl border border-border bg-background p-3 shadow-xs">
            <div className="flex min-w-0 items-start gap-2.5">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary shadow-[0_0_0_4px_hsl(var(--primary-soft))]" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">{label}</p>
                <p className="mt-1 text-sm font-semibold text-primary">{value}</p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden="true" />
          </div>
        ))}
      </div>
    </div>
  );

  const renderFormContent = (idPrefix: string) => (
    <>
      <div className="space-y-2 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
          {isForgotPassword ? <KeyRound className="h-6 w-6" aria-hidden="true" /> : <ShieldCheck className="h-6 w-6" aria-hidden="true" />}
        </span>
        <h2 id={`${idPrefix}-auth-title`} className="pt-2 text-xl font-semibold tracking-tight text-foreground">
          {title}
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
      </div>

      <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4" noValidate>
        {!isLogin && !isForgotPassword && (
          <AuthField
            id={`${idPrefix}-auth-name`}
            icon={<User className="h-4 w-4" />}
            label="Họ và tên"
            placeholder="Nguyễn Văn A"
            value={name}
            onChange={setName}
            autoComplete="name"
            ariaInvalid={name.length > 0 && !isNameValid}
            helperText={
              name.length > 0
                ? isNameValid
                  ? "Tên hiển thị đã sẵn sàng."
                  : "Vui lòng nhập ít nhất 2 ký tự."
                : "Tên này sẽ xuất hiện trong hồ sơ cộng đồng."
            }
            helperTone={name.length > 0 && !isNameValid ? "text-destructive" : "text-muted-foreground"}
          />
        )}

        <AuthField
          id={`${idPrefix}-auth-email`}
          icon={<Mail className="h-4 w-4" />}
          label="Email"
          placeholder="hocgia@example.com"
          type="email"
          value={email}
          onChange={setEmail}
          autoComplete="email"
          ariaInvalid={email.length > 0 && !isEmailValid}
          helperText={
            email.length > 0
              ? isEmailValid
                ? "Email hợp lệ."
                : "Email chưa đúng định dạng."
              : "Dùng email bạn muốn nhận xác minh và thông báo."
          }
          helperTone={
            email.length > 0 && !isEmailValid
              ? "text-destructive"
              : email.length > 0
                ? "text-success"
                : "text-muted-foreground"
          }
        />

        {!isForgotPassword && (
          <AuthField
            id={`${idPrefix}-auth-password`}
            icon={<Lock className="h-4 w-4" />}
            label="Mật khẩu"
            placeholder="Nhập mật khẩu"
            type="password"
            value={password}
            onChange={setPassword}
            autoComplete={isLogin ? "current-password" : "new-password"}
            ariaInvalid={!isLogin && password.length > 0 && !isRegisterPasswordValid}
            helperText={
              isLogin
                ? "Nhập mật khẩu tài khoản YOU BELONG."
                : password.length > 0
                  ? isRegisterPasswordValid
                    ? "Mật khẩu đạt độ dài tối thiểu."
                    : "Mật khẩu cần tối thiểu 8 ký tự."
                  : "Tối thiểu 8 ký tự để bảo vệ tài khoản."
            }
            helperTone={
              !isLogin && password.length > 0 && !isRegisterPasswordValid
                ? "text-destructive"
                : !isLogin && isRegisterPasswordValid
                  ? "text-success"
                  : "text-muted-foreground"
            }
          />
        )}

        {!isLogin && !isForgotPassword && (
          <div className="space-y-2">
            <label htmlFor={`${idPrefix}-auth-province`} className="text-sm font-medium text-foreground">
              Tỉnh/Thành phố
            </label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary" aria-hidden="true" />
              <NativeSelect
                id={`${idPrefix}-auth-province`}
                className="border-border bg-card pl-10 font-medium"
                value={province}
                onChange={(event) => setProvince(event.target.value)}
              >
                {PROVINCES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <p className="text-xs text-muted-foreground">
              Bạn có thể cập nhật lại thông tin này trong hồ sơ cá nhân.
            </p>
          </div>
        )}

        {isForgotPassword && (
          <div className="flex gap-3 rounded-2xl border border-border bg-primary-soft px-4 py-3 text-sm text-primary">
            <KeyRound className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>Hệ thống sẽ gửi email chứa liên kết an toàn để bạn thiết lập mật khẩu mới.</p>
          </div>
        )}

        {isLogin && !isForgotPassword && (
          <div className="text-right">
            <button
              type="button"
              onClick={handleForgotPassword}
              className="rounded-lg text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/35"
            >
              Quên mật khẩu?
            </button>
          </div>
        )}

        {errorMessage && (
          <div className="rounded-2xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm font-semibold text-destructive" role="alert">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="rounded-2xl border border-success/20 bg-success/10 px-4 py-3 text-sm font-semibold text-success" role="status">
            {successMessage}
          </div>
        )}

        <Button
          type="submit"
          disabled={!canSubmit}
          className="h-11 w-full rounded-xl text-sm font-semibold"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
              Đang xử lý...
            </>
          ) : (
            <>
              {submitLabel}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </Button>
      </form>

      {!isForgotPassword && (
        <>
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs font-semibold text-muted-foreground">Hoặc</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => {
              window.location.href = getGoogleLoginUrl();
            }}
            className="h-10 w-full rounded-xl border-border bg-card text-sm text-foreground hover:bg-primary-soft"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-background text-sm shadow-xs" aria-hidden="true">
              G
            </span>
            Tiếp tục với Google
          </Button>
        </>
      )}

      <div className="mt-5 text-center text-sm">
        {isForgotPassword ? (
          <button
            type="button"
            onClick={handleBackToLogin}
            className="rounded-lg font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/35"
          >
            Quay lại đăng nhập
          </button>
        ) : (
          <>
            <span className="text-muted-foreground">
              {isLogin ? "Chưa có tài khoản?" : "Đã có tài khoản?"}
            </span>
            <button
              type="button"
              onClick={() => handleSwitchMode(!isLogin)}
              className="ml-2 rounded-lg font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/35"
            >
              {isLogin ? "Đăng ký" : "Đăng nhập"}
            </button>
          </>
        )}
      </div>
    </>
  );

  const mobileIntro = (
    <AuthIntroPanel>
      {renderIntroContent()}
      <AuthContinueButton onClick={() => setMobileStep("form")} />
    </AuthIntroPanel>
  );

  const mobileForm = (
    <div>
      {!isForgotPassword ? <AuthMobileHeader onBack={() => setMobileStep("intro")} /> : null}
      <AuthFormPanel>{renderFormContent("mobile")}</AuthFormPanel>
    </div>
  );

  return (
    <section
      id="auth_view_section"
      className="relative mx-auto w-full max-w-[1180px] overflow-hidden px-4 py-6 sm:px-6 lg:px-8"
      aria-labelledby="desktop-auth-title"
    >
      <div className="pointer-events-none absolute left-6 top-8 h-56 w-56 rounded-full bg-secondary-soft/70 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute bottom-6 right-4 h-72 w-72 rounded-full bg-primary-soft/80 blur-3xl" aria-hidden="true" />

      {isForgotPassword ? (
        <div className="relative lg:hidden">{mobileForm}</div>
      ) : (
        <AuthMobileStepper step={mobileStep} intro={mobileIntro} form={mobileForm} />
      )}

      <div className="relative hidden gap-8 lg:grid lg:grid-cols-[1.08fr_0.92fr] lg:items-stretch">
        <m.div {...(shouldReduceMotion ? {} : slidePreset)}>
          <AuthIntroPanel className="h-full">{renderIntroContent()}</AuthIntroPanel>
        </m.div>

        <m.div {...(shouldReduceMotion ? {} : withMotionDelay(slidePreset, 0.05))}>
          <AuthFormPanel className="h-full">{renderFormContent("desktop")}</AuthFormPanel>
        </m.div>
      </div>
    </section>
  );
}

interface AuthFieldProps {
  id: string;
  icon: ReactNode;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  autoComplete?: string;
  helperText?: string;
  helperTone?: string;
  ariaInvalid?: boolean;
}

function AuthField({
  id,
  icon,
  label,
  placeholder,
  value,
  onChange,
  type = "text",
  autoComplete,
  helperText,
  helperTone = "text-muted-foreground",
  ariaInvalid,
}: AuthFieldProps) {
  const helperId = helperText ? `${id}-helper` : undefined;

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <div className="relative">
        <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-primary">{icon}</div>
        <Input
          id={id}
          type={type}
          required
          value={value}
          autoComplete={autoComplete}
          aria-invalid={ariaInvalid || undefined}
          aria-describedby={helperId}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="border-border bg-card pl-10 font-medium placeholder:text-muted-foreground/70"
        />
      </div>
      {helperText ? (
        <p id={helperId} className={cn("text-xs font-medium", helperTone)}>
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
