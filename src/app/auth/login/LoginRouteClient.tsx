"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppContext } from "@/providers/AppContext";
import { AuthPage } from "@/features/auth/components/AuthPage";
import { RouteTransition } from "@/shared/components/RouteTransition";

export function LoginRouteClient() {
  const router = useRouter();
  const { currentUser, setCurrentUser } = useAppContext();

  useEffect(() => {
    router.prefetch("/dashboard");

    if (currentUser) {
      router.replace("/dashboard");
    }
  }, [currentUser, router]);

  if (currentUser) {
    return null;
  }

  return (
    <RouteTransition>
      <AuthPage
        onLogin={(user) => {
          setCurrentUser(user);
          router.push("/dashboard");
        }}
        scholars={[]}
      />
    </RouteTransition>
  );
}
