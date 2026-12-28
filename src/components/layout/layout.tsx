import type { ReactNode } from "react";
import { Footer } from "./footer";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-background">
      {/* Subtle grid texture & ambient orange glows */}
      <div className="fixed inset-0 bg-grid-pattern pointer-events-none" />
      <div
        className="fixed -top-24 -right-24 w-[420px] h-[420px] rounded-full pointer-events-none blur-[48px]"
        style={{ background: "radial-gradient(circle, rgba(255, 107, 0, 0.2) 0%, transparent 70%)" }}
      />
      <div
        className="fixed top-[42%] -left-28 w-[360px] h-[360px] rounded-full pointer-events-none blur-[52px]"
        style={{ background: "radial-gradient(circle, rgba(255, 140, 0, 0.13) 0%, transparent 70%)" }}
      />
      <div
        className="fixed -bottom-24 right-[28%] w-[380px] h-[380px] rounded-full pointer-events-none blur-[52px]"
        style={{ background: "radial-gradient(circle, rgba(255, 179, 71, 0.11) 0%, transparent 70%)" }}
      />

      <main className="relative z-10 flex-1 animate-fadeIn">
        {children}
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}
