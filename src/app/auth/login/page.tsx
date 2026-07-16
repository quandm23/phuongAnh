import type { Metadata } from "next";
import { LoginRouteClient } from "@/app/auth/login/LoginRouteClient";

export const metadata: Metadata = {
  title: "Đăng nhập | YOU BELONG",
  description: "Đăng nhập để tham gia cộng đồng YOU BELONG - Tinh Hoa Map.",
};

export default function LoginRoute() {
  return <LoginRouteClient />;
}
