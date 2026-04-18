import { BookOpenText, ChevronRight, Compass, Settings2, Trophy } from 'lucide-react'
import { CaseSelectionGrid } from './OptionalViews'

export default function MainMenu({
  hasStarted,
  onStartSolving,
  onEnterWorkspace,
  onOpenLeaderboard,
  cases,
  onSelectCase,
  selectedCaseId,
}) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1200px] flex-col justify-center gap-6 px-4 py-8 md:px-8">
      <section className="overflow-hidden rounded-3xl border border-slate-800/90 bg-slate-950/70 p-6 md:p-10">
        <div className="grid items-center gap-6 md:grid-cols-[1.2fr_1fr]">
          <div className="space-y-4">
            <p className="text-xs uppercase tracking-[0.25em] text-cyan-300">Welcome To</p>
            <h1 className="text-4xl font-semibold leading-tight text-slate-100 md:text-5xl">
              CaptainSQL
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-slate-300 md:text-base">
              Enter the command desk, inspect scenario-driven datasets, and solve each case with sharp SQL logic.
              Every query reveals another clue.
            </p>

            {!hasStarted ? (
              <button
                type="button"
                onClick={onStartSolving}
                className="inline-flex items-center gap-2 rounded-2xl border border-cyan-400/50 bg-cyan-500/20 px-6 py-3 text-sm font-semibold text-cyan-50 transition hover:bg-cyan-500/30"
              >
                Start Solving!
                <ChevronRight size={18} />
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onEnterWorkspace}
                  className="inline-flex items-center gap-2 rounded-2xl border border-cyan-400/50 bg-cyan-500/20 px-5 py-3 text-sm font-semibold text-cyan-50 transition hover:bg-cyan-500/30"
                >
                  Enter Investigation
                  <ChevronRight size={18} />
                </button>
                <button
                  type="button"
                  onClick={onOpenLeaderboard}
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-slate-200 transition hover:border-cyan-400"
                >
                  <Trophy size={16} className="text-cyan-300" />
                  Leaderboard
                </button>
              </div>
            )}
          </div>

          <aside className="rounded-2xl border border-violet-400/35 bg-violet-500/10 p-4">
            <p className="text-xs uppercase tracking-[0.15em] text-violet-300">Main Menu</p>
            <div className="mt-3 space-y-2 text-sm text-slate-200">
              <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-2">
                <BookOpenText size={15} className="text-cyan-300" />
                Scenario Cases
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-2">
                <Compass size={15} className="text-cyan-300" />
                Guided Mode
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-2">
                <Settings2 size={15} className="text-cyan-300" />
                Preferences
              </div>
            </div>
          </aside>
        </div>
      </section>

      {hasStarted ? (
        <section className="rounded-3xl border border-slate-800/90 bg-slate-950/70 p-4 md:p-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-100">Available Scenarios</h2>
            <p className="text-xs uppercase tracking-[0.15em] text-slate-400">Select your next case</p>
          </div>
          <CaseSelectionGrid cases={cases} onSelectCase={onSelectCase} selectedCaseId={selectedCaseId} />
        </section>
      ) : null}
    </main>
  )
}
