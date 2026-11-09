import type { ReactNode } from "react";

type MessageTone = "info" | "warning" | "success" | "error";

interface MessageProps {
  children: ReactNode;
  tone?: MessageTone;
}

const toneClasses: Record<MessageTone, string> = {
  info: "border-cyan-200/15 bg-cyan-200/6 text-cyan-50",
  warning: "border-amber-200/20 bg-amber-300/10 text-amber-100",
  success: "border-emerald-200/20 bg-emerald-300/10 text-emerald-100",
  error: "border-rose-200/20 bg-rose-300/10 text-rose-100",
};

export function Message({ children, tone = "info" }: MessageProps) {
  return (
    <div
      aria-live={tone === "error" ? "assertive" : "polite"}
      className={`rounded-xl border px-4 py-3 text-sm leading-6 ${toneClasses[tone]}`}
      role={tone === "error" ? "alert" : "status"}
    >
      {children}
    </div>
  );
}
