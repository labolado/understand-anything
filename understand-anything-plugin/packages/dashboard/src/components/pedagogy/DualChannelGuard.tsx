import type { ReactNode } from "react";

export interface DualChannelGuardProps {
  isSpeaking: boolean;
  children: ReactNode;
}

export function DualChannelGuard({ isSpeaking, children }: DualChannelGuardProps) {
  return (
    <div
      className={`transition-opacity duration-300 ${
        isSpeaking ? "opacity-30 blur-sm" : "opacity-100"
      }`}
    >
      {children}
    </div>
  );
}
