/* Timeline Estimator — the calculation, shared by the tool and by the
 * server (to rebuild a shared result and its link-preview headline). */
import {
  TIMELINE_PROJECT_TYPES,
  TIMELINE_FEATURES,
  TIMELINE_READINESS,
  TIMELINE_FEEDBACK,
  TIMELINE_INTEGRATIONS,
} from "@/mock/tools";

export interface TimelineSelections {
  projectTypes: string[];
  features:     string[];
  readiness:    string;
  feedback:     string;
  integrations: string[];
}

export const EMPTY_TIMELINE: TimelineSelections = { projectTypes: [], features: [], readiness: "", feedback: "", integrations: [] };

function addWeeks(date: Date, weeks: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + Math.round(weeks * 7));
  return d;
}

function clamp(v: number, min: number, max: number) { return Math.min(max, Math.max(min, v)); }

export function computeTimeline(sel: TimelineSelections, today: Date = new Date()) {
    const selectedTypes = TIMELINE_PROJECT_TYPES.filter((t) => sel.projectTypes.includes(t.id));
    if (!selectedTypes.length) return null;

    /* Use the most complex selected type as the base (highest dev phase max) */
    const pt = selectedTypes.reduce((max, t) =>
      t.phases.dev[1] > max.phases.dev[1] ? t : max, selectedTypes[0]);

    /* Each additional selected type adds 35% of its dev time to the primary */
    const multiTypeExtra = selectedTypes
      .filter((t) => t.id !== pt.id)
      .reduce((sum, t) => sum + t.phases.dev[1] * 0.35, 0);

    /* Feature weeks */
    const featureWeeks = TIMELINE_FEATURES
      .filter((f) => sel.features.includes(f.id))
      .reduce((s, f) => s + f.weeks, 0);

    /* Modifier deltas */
    const readinessDelta = TIMELINE_READINESS.find((r) => r.id === sel.readiness)?.weeksDelta ?? 0;
    const feedbackDelta  = TIMELINE_FEEDBACK.find((f) => f.id === sel.feedback)?.weeksDelta ?? 0;
    /* Sum across all selected integrations (multi-select, [] = standard/zero) */
    const integDelta     = TIMELINE_INTEGRATIONS
      .filter((i) => sel.integrations.includes(i.id))
      .reduce((s, i) => s + i.weeksDelta, 0);
    const totalDelta     = readinessDelta + feedbackDelta + integDelta;

    /* Phases with feature weeks distributed proportionally (bulk goes to dev) */
    const devExtra = featureWeeks * 0.8;
    const qaExtra  = featureWeeks * 0.2;

    const phases = [
      { name: "Discovery",   min: pt.phases.discovery[0],           max: pt.phases.discovery[1] },
      { name: "Design",      min: clamp(pt.phases.design[0]   + (readinessDelta < 0 ? readinessDelta : 0), 0, 99),
                             max: clamp(pt.phases.design[1]   + Math.max(0, readinessDelta), 0, 99) },
      { name: "Development", min: pt.phases.dev[0] + devExtra + multiTypeExtra, max: pt.phases.dev[1] + devExtra + multiTypeExtra },
      { name: "QA & Test",   min: pt.phases.qa[0]  + qaExtra,       max: pt.phases.qa[1]  + qaExtra  },
      { name: "Launch",      min: pt.phases.launch[0],              max: pt.phases.launch[1] },
    ].map((p) => ({ ...p, min: Math.max(0.5, Math.round(p.min * 2) / 2), max: Math.max(0.5, Math.round(p.max * 2) / 2) }));

    /* Adjust dev phase for feedback/integration delta */
    phases[2].min = Math.max(0.5, phases[2].min + Math.max(0, totalDelta) * 0.6);
    phases[2].max = Math.max(0.5, phases[2].max + Math.max(0, totalDelta));

    const totalMin = phases.reduce((s, p) => s + p.min, 0);
    const totalMax = phases.reduce((s, p) => s + p.max, 0);

    const normalLaunch = addWeeks(today, totalMax);
    const fastLaunch   = addWeeks(today, Math.round(totalMin * 0.85));
    const relaxedLaunch = addWeeks(today, totalMax * 1.15);

    return { phases, totalMin: Math.round(totalMin), totalMax: Math.round(totalMax), normalLaunch, fastLaunch, relaxedLaunch };
}

/** Keeps only ids that exist; returns null if the selection can't produce a result. */
export function cleanTimelineSelections(raw: unknown): TimelineSelections | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const ids = (v: unknown, list: readonly { id: string }[]) =>
    Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && list.some((o) => o.id === x)) : [];
  const one = (v: unknown, list: readonly { id: string }[]) => (typeof v === "string" && list.some((o) => o.id === v) ? v : "");
  const sel: TimelineSelections = {
    projectTypes: ids(r.projectTypes, TIMELINE_PROJECT_TYPES),
    features:     ids(r.features, TIMELINE_FEATURES),
    readiness:    one(r.readiness, TIMELINE_READINESS),
    feedback:     one(r.feedback, TIMELINE_FEEDBACK),
    integrations: ids(r.integrations, TIMELINE_INTEGRATIONS),
  };
  return sel.projectTypes.length ? sel : null;
}
