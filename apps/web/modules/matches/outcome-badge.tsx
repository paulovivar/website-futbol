import { OUTCOME_LABEL, matchOutcome, type MatchSummary } from "@azogues/domain";
import { cx } from "@azogues/ui";

const COLOR = { win: "bg-win", draw: "bg-draw", loss: "bg-loss" } as const;

/** V / E / D con el texto completo para lectores de pantalla (el color nunca es la única señal). */
export function OutcomeBadge({ match }: { match: MatchSummary }) {
  const outcome = matchOutcome(match);
  if (!outcome) return null;
  return (
    <span className={cx("inline-flex size-7 items-center justify-center font-display text-sm font-bold text-white", COLOR[outcome])} title={OUTCOME_LABEL[outcome]}>
      <span aria-hidden="true">{OUTCOME_LABEL[outcome][0]}</span>
      <span className="sr-only">{OUTCOME_LABEL[outcome]}</span>
    </span>
  );
}
