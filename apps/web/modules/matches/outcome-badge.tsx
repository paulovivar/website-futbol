import { OUTCOME_LABEL, matchOutcome, type MatchSummary } from "@azogues/domain";
import { cx } from "@azogues/ui";

const COLOR = { win: "bg-win", draw: "bg-draw", loss: "bg-loss" } as const;

/**
 * V / E / D con el nombre completo (el color nunca es la única señal).
 * role="img" + aria-label: el lector anuncia «Victoria» una sola vez, y title
 * lo muestra al pasar el ratón.
 */
export function OutcomeBadge({ match }: { match: MatchSummary }) {
  const outcome = matchOutcome(match);
  if (!outcome) return null;
  const label = OUTCOME_LABEL[outcome];
  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className={cx("inline-flex size-7 items-center justify-center font-display text-sm font-bold text-white", COLOR[outcome])}
    >
      <span aria-hidden="true">{label[0]}</span>
    </span>
  );
}
