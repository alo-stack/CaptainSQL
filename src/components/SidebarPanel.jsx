import { FolderKanban, Lightbulb, PenSquare, ScrollText, Sparkles, StepForward } from 'lucide-react'
import { useMemo, useState } from 'react'
import CollapsibleSection from './CollapsibleSection'
import ProgressTracker from './ProgressTracker'

export default function SidebarPanel({
  caseTitle,
  narrative,
  objective,
  objectives,
  step,
  totalSteps,
  tables,
  clues,
  hints,
  newlyUnlocked,
  onLoadStarter,
  onAppendNoirNote,
  onAdvanceObjective,
  onPreviewTable,
}) {
  const [showFullBrief, setShowFullBrief] = useState(false)
  const tableItems = tables.map((label) => ({ id: label, label }))
  const clueItems = clues.map((label) => ({ id: label, label }))
  const hintItems = hints.map((hint) => ({ id: hint.id, label: hint.text, locked: hint.locked }))
  const narrativeParagraphs = useMemo(
    () => String(narrative || '').split(/\n\s*\n/g).map((item) => item.trim()).filter(Boolean),
    [narrative],
  )
  const visibleBrief = showFullBrief ? narrativeParagraphs : narrativeParagraphs.slice(0, 2)
  const upcomingObjectives = (Array.isArray(objectives) ? objectives : [])
    .slice(step, step + 3)
    .map((item, index) => ({ id: `${step + index + 1}-${item}`, label: item }))

  return (
    <aside className="space-y-4 rounded-3xl border border-slate-800/90 bg-slate-950/65 p-4 shadow-2xl shadow-cyan-900/10 md:p-5">
      <section className="space-y-3 rounded-2xl border border-cyan-500/30 bg-gradient-to-b from-cyan-500/10 via-slate-900/70 to-slate-950/80 p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">Active Case</p>
          <span className="rounded-lg border border-cyan-400/30 bg-cyan-500/15 px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-cyan-100">
            Act {Math.min(5, Math.max(1, Math.ceil(step / 4)))}
          </span>
        </div>
        <h1 className="text-2xl font-semibold leading-tight text-slate-100">{caseTitle}</h1>

        <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/55 p-3">
          <p className="text-xs uppercase tracking-[0.16em] text-slate-400">Case Brief</p>
          <div className="space-y-2 text-sm leading-relaxed text-slate-300">
            {visibleBrief.map((paragraph, index) => (
              <p key={`${paragraph}-${index}`}>{paragraph}</p>
            ))}
          </div>
          {narrativeParagraphs.length > 2 ? (
            <button
              type="button"
              onClick={() => setShowFullBrief((prev) => !prev)}
              className="text-xs font-semibold uppercase tracking-[0.12em] text-cyan-300 transition hover:text-cyan-200"
            >
              {showFullBrief ? 'Collapse Brief' : 'Read Full Brief'}
            </button>
          ) : null}
        </div>
      </section>

      <section className="rounded-2xl border border-violet-400/40 bg-violet-500/10 p-4">
        <p className="mb-1 text-xs uppercase tracking-[0.15em] text-violet-300">Current Objective</p>
        <p className="text-sm font-medium leading-relaxed text-slate-100">{objective}</p>

        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={onLoadStarter}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-400/45 bg-cyan-500/20 px-3 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-cyan-100 transition hover:bg-cyan-500/30"
          >
            <Sparkles size={14} />
            Load Starter SQL
          </button>
          <button
            type="button"
            onClick={onAppendNoirNote}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/75 px-3 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-slate-100 transition hover:border-cyan-400"
          >
            <PenSquare size={14} />
            Add Detective Note
          </button>
          <button
            type="button"
            onClick={onAdvanceObjective}
            className="sm:col-span-2 inline-flex items-center justify-center gap-2 rounded-xl border border-violet-400/50 bg-violet-500/20 px-3 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-violet-100 transition hover:bg-violet-500/30"
          >
            <StepForward size={14} />
            Advance To Next Objective
          </button>
        </div>
      </section>

      <ProgressTracker step={step} totalSteps={totalSteps} />

      {upcomingObjectives.length > 0 ? (
        <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-4">
          <p className="mb-2 text-xs uppercase tracking-[0.16em] text-slate-400">Coming Up</p>
          <div className="space-y-2">
            {upcomingObjectives.map((item) => (
              <div key={item.id} className="rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs leading-relaxed text-slate-300">
                {item.label}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <div className="space-y-3">
        <CollapsibleSection
          title="Available Tables"
          icon={FolderKanban}
          items={tableItems}
          newlyUnlocked={newlyUnlocked}
          ctaLabel="View 5 rows"
          onItemCta={onPreviewTable}
          lockOpen
        />
        <CollapsibleSection
          title="Clues Discovered"
          icon={ScrollText}
          items={clueItems}
          newlyUnlocked={newlyUnlocked}
        />
        <CollapsibleSection
          title="Hints"
          icon={Lightbulb}
          items={hintItems}
          type="hint"
          newlyUnlocked={newlyUnlocked}
        />
      </div>
    </aside>
  )
}
