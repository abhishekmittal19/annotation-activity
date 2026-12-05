"use client";

import React, { useState } from "react";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { Toaster } from "react-hot-toast";

export function AppShell({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#12111d",
            color: "#f4f4f8",
            border: "1px solid rgba(167,139,250,0.22)",
            fontSize: "12px",
          },
        }}
      />
      <div className="relative min-h-screen bg-[#05050a] text-zinc-100 overflow-x-hidden">
        {/* Atmospheric Aurora Borealis Ambient Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-0 h-[340px] bg-[radial-gradient(ellipse_75%_55%_at_55%_-10%,rgba(139,92,246,0.16),transparent_65%),radial-gradient(ellipse_50%_45%_at_85%_0%,rgba(52,211,153,0.08),transparent_60%)]"
        />

        <Sidebar
          mobileOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
        />

        <div className="relative z-10 min-h-screen pl-0 md:pl-[68px] xl:pl-[248px] transition-all duration-200">
          <Header onMenuClick={() => setMobileMenuOpen(true)} />

          <main className="w-full px-4 py-5 sm:px-6 xl:px-8">
            <div className="mx-auto w-full max-w-[1680px] min-w-0">
              {children}
            </div>
          </main>
        </div>
      </div>
    </>
  );
}
