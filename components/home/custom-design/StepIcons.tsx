import type { ReactNode } from "react";

/** Pink step icons — match Vi.Luxora custom design mockup */

const pink = "#FF3E6C";

function IconCircle({ children }: { children: ReactNode }) {
  return (
    <span
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full sm:h-12 sm:w-12"
      style={{ backgroundColor: `${pink}18` }}
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-full sm:h-9 sm:w-9" style={{ backgroundColor: pink }}>
        {children}
      </span>
    </span>
  );
}

export function StepIconUpload({ className }: { className?: string }) {
  return (
    <IconCircle>
      <svg className={className ?? "h-4 w-4 text-white"} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M19.35 10.04A7.49 7.49 0 0012 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 000 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z" />
      </svg>
    </IconCircle>
  );
}

export function StepIconPalette({ className }: { className?: string }) {
  return (
    <IconCircle>
      <svg className={className ?? "h-4 w-4 text-white"} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M12 3c-4.97 0-9 3.58-9 8 0 2.03.94 3.87 2.47 5.17.55.44 1.3.38 1.77-.14L7.5 14.5c.83-.83 2.17-.83 3 0 .83.83.83 2.17 0 3l-1.26 1.26c.52.47.58 1.22.14 1.77C8.13 20.06 10 21 12 21c4.42 0 8-3.58 8-8 0-4.42-3.58-8-8-8zm-5 8c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm3-4c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm4 0c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm3 4c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z" />
      </svg>
    </IconCircle>
  );
}

export function StepIconEdit({ className }: { className?: string }) {
  return (
    <IconCircle>
      <svg className={className ?? "h-4 w-4 text-white"} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1.003 1.003 0 000-1.42l-2.34-2.34a1.003 1.003 0 00-1.42 0l-1.83 1.83 3.75 3.75 1.84-1.82z" />
      </svg>
    </IconCircle>
  );
}

export function StepIconPayment({ className }: { className?: string }) {
  return (
    <IconCircle>
      <svg className={className ?? "h-4 w-4 text-white"} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M20 4H4c-1.11 0-2 .89-2 2v12c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4V10h16v8zm0-10H4V6h16v2z" />
        <path d="M14 14h4v2h-4v-2z" opacity="0.9" />
      </svg>
    </IconCircle>
  );
}

export function StepIconDelivery({ className }: { className?: string }) {
  return (
    <IconCircle>
      <svg className={className ?? "h-4 w-4 text-white"} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4zM6 18.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm13.5-9l1.96 2.5H17V9.5h2.5zm-1.5 9c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z" />
      </svg>
    </IconCircle>
  );
}

export const STEP_ICONS = [
  StepIconUpload,
  StepIconPalette,
  StepIconEdit,
  StepIconPayment,
  StepIconDelivery,
] as const;

export function FieldIconUser({ className }: { className?: string }) {
  return (
    <svg className={className ?? "h-4 w-4"} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
    </svg>
  );
}

export function FieldIconPhone({ className }: { className?: string }) {
  return (
    <svg className={className ?? "h-4 w-4"} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1C10.85 21 3 13.15 3 3a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.46.57 3.58a1 1 0 01-.24 1.01l-2.2 2.2z" />
    </svg>
  );
}

export function FieldIconEmail({ className }: { className?: string }) {
  return (
    <svg className={className ?? "h-4 w-4"} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
    </svg>
  );
}

export function FieldIconNotes({ className }: { className?: string }) {
  return (
    <svg className={className ?? "h-4 w-4"} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z" />
    </svg>
  );
}

export function ChevronLeftIcon({ className }: { className?: string }) {
  return (
    <svg className={className ?? "h-6 w-6"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 18l-6-6 6-6" />
    </svg>
  );
}

export function UploadCloudIcon({ className }: { className?: string }) {
  return (
    <svg className={className ?? "h-12 w-12 text-[#FF3E6C]"} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M19.35 10.04A7.49 7.49 0 0012 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 000 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z" />
    </svg>
  );
}
