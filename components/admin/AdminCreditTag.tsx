/** Creator credits — plain text under Vi.Luxora / Admin header (no box). */
export function AdminCreditTag({ compact = false }: { compact?: boolean }) {
  const lineClass = compact
    ? "text-[11px] font-bold leading-snug text-white"
    : "text-[10px] font-bold leading-snug text-white";

  const descClass = compact
    ? "mt-2 text-[10px] font-bold leading-relaxed text-white/90"
    : "mt-2.5 text-[11px] font-bold leading-relaxed text-white/90 sm:text-xs";

  return (
    <div className={compact ? "mt-2" : "mt-3 border-t border-white/10 pt-3"}>
      <p className={`${lineClass} whitespace-nowrap`}>Created by Tushar Rakholiya</p>
      <p className={`${lineClass} mt-1 whitespace-nowrap`}>Owner is Fenil Hirpara</p>
      <p className={descClass}>
        This Website is Created by Tushar Rakhliya and the Ceo of this Vi.luxora Company is Fenil
        Hirpara
      </p>
    </div>
  );
}
