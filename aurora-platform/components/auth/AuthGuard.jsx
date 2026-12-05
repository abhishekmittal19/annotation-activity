"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAppSelector } from "@/store";

const PUBLIC_ROUTES = ["/login", "/register"];

export function AuthGuard({ children }) {
  const router = useRouter();
  const pathname = usePathname();

  const { isAuthenticated, isLoading } = useAppSelector((state) => state.auth);
  const isPublicRoute = PUBLIC_ROUTES.includes(pathname);

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated && !isPublicRoute) {
      router.replace("/login");
      return;
    }

    if (isAuthenticated && isPublicRoute) {
      router.replace("/dashboard");
    }
  }, [isAuthenticated, isLoading, isPublicRoute, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#05050a] flex flex-col items-center justify-center gap-4">
        <div className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-violet-500/35 bg-[#0b0b13] shadow-lg shadow-violet-500/15">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-violet-400/25 border-t-violet-400" />
        </div>
        <div className="text-center">
          <p className="text-xs font-semibold tracking-[0.22em] text-zinc-200 uppercase">
            AURORA
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Initializing workspace...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated && !isPublicRoute) {
    return null;
  }

  return <>{children}</>;
}
