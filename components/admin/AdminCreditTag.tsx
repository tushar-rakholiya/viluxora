/** Creator credits — plain text under Vi.Luxora / Admin header (no box). */
export function AdminCreditTag({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? "mt-2" : "mt-3 border-t border-white/10 pt-3"}>
      <p
        className={
          compact
            ? "text-[11px] font-bold leading-snug text-white"
            : "text-xs font-bold leading-snug text-white sm:text-sm"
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
