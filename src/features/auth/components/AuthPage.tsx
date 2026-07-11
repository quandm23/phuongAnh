"use client";

import { useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  CheckCircle,
  KeyRound,
  LoaderCircle,
  Lock,
  Mail,
  Star,
  User,
} from "lucide-react";
import type { Scholar } from "@/types/app";
import {
  ApiClientError,
  getGoogleLoginUrl,
  loginWithPassword,
  registerWithPassword,
  requestPasswordReset,
} from "@/services/auth/authService";

interface AuthPageProps {
  onLogin: (user: Scholar) => void;
  scholars: Scholar[];
}

export function AuthPage({ onLogin, scholars }: AuthPageProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [province, setProvince] = useState("Hà Nội");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAuthSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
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
  };

  const title = isForgotPassword
    ? "Đặt lại mật khẩu"
    : isLogin
      ? "Đăng nhập thành viên"
      : "Tạo tài khoản";

  const description = isForgotPassword
    ? "Nhập email của bạn để nhận liên kết khôi phục mật khẩu bảo mật."
    : isLogin
      ? "Chào mừng bạn quay lại. Đăng nhập để kết nối và cập nhật thông tin học giả."
      : "Đăng ký tài khoản thành viên để bắt đầu hành trình cùng cộng đồng học giả.";

  const submitLabel = isForgotPassword
    ? "Gửi liên kết đặt lại"
    : isLogin
      ? "Đăng nhập ngay"
      : "Tạo tài khoản";

  return (
    <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 py-8 lg:grid-cols-12" id="auth_view_section">
      <div className="space-y-8 lg:col-span-7">
        <div className="space-y-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-amber-700">
            <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
            {isForgotPassword ? "Khôi phục tài khoản" : "Mạng lưới học giả"}
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl">
            {isForgotPassword
              ? "Khôi phục quyền truy cập tài khoản an toàn"
              : "Tham gia mạng lưới kết nối học giả danh giá YOU BELONG"}
          </h2>
          <p className="max-w-3xl text-sm leading-relaxed text-gray-600 md:text-base">
            {isForgotPassword
              ? "Quy trình xác minh và khôi phục được bảo mật tối đa, giúp bảo vệ dữ liệu cá nhân của bạn."
              : "Đăng ký tài khoản để tạo lập hồ sơ học giả cá nhân, định vị bản thân trên bản đồ tri thức và nhận các đặc quyền từ Ban tổ chức."}
          </p>
        </div>

        <div className="rounded-[30px] border border-emerald-100 bg-[linear-gradient(135deg,#fbf8ef_0%,#f5fbf7_55%,#ffffff_100%)] p-6 shadow-sm">
          <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-gray-500">
            {isForgotPassword ? "Quy trình khôi phục mật khẩu" : "Các bước gia nhập cộng đồng"}
          </h3>
          <div className={`mt-6 grid gap-4 ${isForgotPassword ? "md:grid-cols-4" : "md:grid-cols-5"}`}>
            {(isForgotPassword
              ? [
                  ["Bước 1", "Nhập email"],
                  ["Bước 2", "Mở liên kết"],
                  ["Bước 3", "Tạo mật khẩu mới"],
                  ["Bước 4", "Đăng nhập lại"],
                ]
              : [
                  ["Bước 1", "Tạo tài khoản"],
                  ["Bước 2", "Khởi tạo hồ sơ"],
                  ["Bước 3", "Xác minh email"],
                  ["Bước 4", "Đăng nhập"],
                  ["Bước 5", "Hoàn thiện hồ sơ"],
                ]).map(([step, label], index) => (
              <div
                key={step}
                className={`rounded-2xl border p-4 text-center shadow-sm ${
                  index === (isForgotPassword ? 3 : 4)
                    ? "border-amber-200 bg-amber-50"
                    : "border-gray-100 bg-white"
                }`}
              >
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">{step}</p>
                <p className="mt-2 text-sm font-semibold text-gray-900">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {(isForgotPassword
            ? [
                "Bảo mật tối đa thông tin đăng nhập cá nhân.",
                "Gửi liên kết khôi phục qua email đăng ký chính thức.",
                "Liên kết đặt lại mật khẩu giới hạn thời gian sử dụng.",
                "Mật khẩu mới yêu cầu đáp ứng chuẩn bảo mật cao.",
              ]
            : [
                "Tài khoản học viên được bảo mật và định danh chính xác.",
                "Hồ sơ cá nhân được khởi tạo ngay sau khi đăng ký.",
                "Xác thực email tự động giúp kích hoạt tài khoản an toàn.",
                "Hệ thống hỗ trợ cập nhật thông tin học thuật linh hoạt.",
              ]).map((item) => (
            <div key={item} className="flex gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
              <CheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-emerald-600" />
              <p className="text-sm text-gray-600">{item}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-5">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[32px] border border-gray-100 bg-white p-8 shadow-sm"
        >
          <div className="space-y-2 text-center">
            <h3 className="text-2xl font-bold tracking-tight text-gray-900">{title}</h3>
            <p className="text-sm leading-relaxed text-gray-500">{description}</p>
          </div>

          <form onSubmit={handleAuthSubmit} className="mt-8 space-y-4">
            {!isLogin && !isForgotPassword && (
              <Field
                icon={<User className="h-4 w-4" />}
                label="Họ và tên"
                placeholder="Nguyễn Văn A"
                value={name}
                onChange={setName}
              />
            )}

            <Field
              icon={<Mail className="h-4 w-4" />}
              label="Email"
              placeholder="hocgia@example.com"
              type="email"
              value={email}
              onChange={setEmail}
            />

            {!isForgotPassword && (
              <Field
                icon={<Lock className="h-4 w-4" />}
                label="Mật khẩu"
                placeholder="••••••••"
                type="password"
                value={password}
                onChange={setPassword}
              />
            )}

            {!isLogin && !isForgotPassword && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">
                  Tỉnh/Thành phố
                </label>
                <select
                  className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none"
                  value={province}
                  onChange={(event) => setProvince(event.target.value)}
                >
                  {["Hà Nội", "TP. Hồ Chí Minh", "Đà Nẵng", "Cần Thơ", "Bình Dương"].map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-gray-400">
                  Tỉnh/Thành phố nơi bạn đang sinh sống hoặc học tập (có thể thay đổi sau).
                </p>
              </div>
            )}

            {isForgotPassword && (
              <div className="flex gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/80 px-4 py-3 text-sm text-emerald-800">
                <KeyRound className="mt-0.5 h-4 w-4 flex-shrink-0" />
                <p>
                  Hệ thống sẽ gửi một email xác thực chứa liên kết an toàn để bạn thiết lập lại mật khẩu mới.
                </p>
              </div>
            )}

            {isLogin && !isForgotPassword && (
              <div className="text-right">
                <button
                  type="button"
                  onClick={() => {
                    resetMode();
                    setIsForgotPassword(true);
                  }}
                  className="text-xs font-semibold text-emerald-700 hover:underline"
                >
                  Quên mật khẩu?
                </button>
              </div>
            )}

            {errorMessage && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {errorMessage}
              </div>
            )}

            {successMessage && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                {successMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#014D2D] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#0A5C36] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Đang xử lý...
                </>
              ) : (
                <>
                  {submitLabel}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {!isForgotPassword && (
            <>
              <div className="my-6 flex items-center gap-4">
                <div className="h-px flex-1 bg-gray-100" />
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-gray-300">Hoặc</span>
                <div className="h-px flex-1 bg-gray-100" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    window.location.href = getGoogleLoginUrl();
                  }}
                  className="rounded-2xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
                >
                  Google
                </button>
                <button
                  type="button"
                  disabled
                  className="cursor-not-allowed rounded-2xl border border-gray-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-gray-400"
                >
                  Facebook
                </button>
              </div>
            </>
          )}

          <div className="mt-6 text-center text-sm">
            {isForgotPassword ? (
              <button
                type="button"
                onClick={() => {
                  resetMode();
                  setIsForgotPassword(false);
                }}
                className="font-semibold text-[#014D2D] hover:underline"
              >
                Quay lại đăng nhập
              </button>
            ) : (
              <>
                <span className="text-gray-500">
                  {isLogin ? "Chưa có tài khoản?" : "Đã có tài khoản?"}
                </span>
                <button
                  type="button"
                  onClick={() => handleSwitchMode(!isLogin)}
                  className="ml-2 font-semibold text-[#014D2D] hover:underline"
                >
                  {isLogin ? "Đăng ký" : "Đăng nhập"}
                </button>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

interface FieldProps {
  icon: React.ReactNode;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}

function Field({
  icon,
  label,
  placeholder,
  value,
  onChange,
  type = "text",
}: FieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">{label}</label>
      <div className="relative">
        <div className="pointer-events-none absolute left-3.5 top-3.5 text-gray-400">{icon}</div>
        <input
          type={type}
          required
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="w-full rounded-2xl border border-gray-200 py-3 pl-10 pr-4 text-sm focus:border-[#014D2D] focus:outline-none"
        />
      </div>
    </div>
  );
}
