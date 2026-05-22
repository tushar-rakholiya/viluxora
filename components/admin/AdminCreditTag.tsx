/** Sidebar / mobile footer — creator credits (bold, high-contrast for admin visibility). */
export function AdminCreditTag({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={
        compact
          ? "rounded-xl border border-[#FF3E6C]/35 bg-gradient-to-br from-[#FF3E6C]/20 via-[#B76E79]/15 to-black/40 px-3 py-2.5 shadow-[0_0_24px_rgba(255,62,108,0.12)]"
          : "mx-3 mb-4 rounded-2xl border border-[#FF3E6C]/40 bg-gradient-to-br from-[#FF3E6C]/25 via-[#B76E79]/20 to-black/50 px-4 py-3.5 shadow-[0_0_32px_rgba(255,62,108,0.18)]"
      }
    >
      <p
        className={
          compact
            ? "font-[family-name:var(--font-display)] text-sm font-bold tracking-wide text-white"
            : "font-[family-name:var(--font-display)] text-base font-bold tracking-wide text-white"
        }
      >
        Vi.Luxora
      </p>
      <p
        className={
          compact
            ? "mt-1.5 text-[11px] font-bold leading-snug text-[#FFD6E8]"
            : "mt-2 text-xs font-bold leading-snug text-[#FFD6E8] sm:text-sm"
        }
      >
        Created by Tushar Rakholiya
      </p>
      <p
        className={
          compact
            ? "mt-1 text-[11px] font-bold leading-snug text-white"
            : "mt-1.5 text-xs font-bold leading-snug text-white sm:text-sm"
        }
      >
        Owner is Fenil Hirpara
      </p>
    </div>
  );
}
