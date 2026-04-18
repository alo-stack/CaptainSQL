export default function ProgressTracker({ step, totalSteps }) {
  const safeTotalSteps = Math.max(1, totalSteps)
  const progress = Math.round((step / safeTotalSteps) * 100)

  return (
    <section className="rounded-2xl border border-cyan-500/30 bg-slate-900/70 p-4">
      <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-wide text-cyan-300">
        <span>Progress</span>
        <span>
          Step {step} of {safeTotalSteps}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-400 transition-all duration-700 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </section>
  )
}
