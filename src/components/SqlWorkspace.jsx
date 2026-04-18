import { Play, Sparkles } from 'lucide-react'
import FeedbackAlert from './FeedbackAlert'
import ResultsTable from './ResultsTable'
import SqlEditor from './SqlEditor'

export default function SqlWorkspace({
  query,
  onQueryChange,
  onRun,
  isRunning,
  resultColumns,
  resultRows,
  feedback,
}) {
  return (
    <section className="space-y-4 rounded-3xl border border-slate-800/90 bg-slate-950/65 p-4 shadow-2xl shadow-violet-900/10 md:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold tracking-wide text-slate-200">Investigation Workspace</p>
        <button
          type="button"
          disabled={isRunning}
          onClick={onRun}
          className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/20 px-4 py-2 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-500/30 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isRunning ? (
            <>
              <Sparkles size={16} className="animate-pulse" />
              Executing...
            </>
          ) : (
            <>
              <Play size={16} />
              Run Query
            </>
          )}
        </button>
      </div>

      <SqlEditor value={query} onChange={onQueryChange} disabled={isRunning} />
      <ResultsTable columns={resultColumns} rows={resultRows} />
      <FeedbackAlert type={feedback.type} message={feedback.message} />
    </section>
  )
}
