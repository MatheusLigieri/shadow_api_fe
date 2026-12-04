import type { ReactNode } from "react";
import { Notice } from "flyer-react";

type MessageTone = "info" | "note" | "error";

interface MessageProps {
  children: ReactNode;
  tone?: MessageTone;
  title?: string;
  // Anuncia o aviso quando ele aparece ou muda após uma ação.
  live?: boolean;
  action?: ReactNode;
}

const NOTICE_TONE = { info: "accent", note: "ink", error: "laser" } as const;

export function Message({
  children,
  tone = "info",
  title,
  live = false,
  action,
}: MessageProps) {
  const role = tone === "error" ? "alert" : live ? "status" : undefined;

  return (
    <Notice role={role} title={title} tone={NOTICE_TONE[tone]}>
      <p>{children}</p>
      {action}
    </Notice>
  );
}
