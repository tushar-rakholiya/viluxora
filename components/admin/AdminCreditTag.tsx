/** Creator credits — luxury two-line tag under Vi.Luxora / Admin (no box). */
export function AdminCreditTag({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? "mt-2" : "mt-3 border-t border-white/10 pt-3"}>
      <p
        className={
          compact ? "admin-credit-luxury admin-credit-luxury--compact" : "admin-credit-luxury"
        }
      >
        This Website is Created by Tushar Rakhliya
      </p>
      <p
        className={
          compact
            ? "admin-credit-luxury admin-credit-luxury--compact admin-credit-luxury--second mt-2"
            : "admin-credit-luxury admin-credit-luxury--second mt-2.5"
        }
      >
        The Ceo of this Vi.luxora Company is Fenil Hirpara
      </p>
    </div>
  );
}
