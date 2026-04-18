export function LeaderboardPanel({ players }) {
  return (
    <div className="space-y-2">
      {players.map((player) => (
        <div
          key={player.rank}
          className="grid grid-cols-[56px_1fr_90px_90px] items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm"
        >
          <span className="font-semibold text-cyan-300">#{player.rank}</span>
          <span className="text-slate-100">{player.name}</span>
          <span className="text-right text-slate-300">{player.score}</span>
          <span className="text-right text-slate-400">{player.time}</span>
        </div>
      ))}
    </div>
  )
}

export function CaseSelectionGrid({ cases, onSelectCase, selectedCaseId }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {cases.map((item) => (
        <button
          type="button"
          key={item.id}
          onClick={() => onSelectCase?.(item)}
          className={`rounded-2xl border bg-slate-900/60 p-4 text-left transition hover:border-cyan-400/50 ${
            selectedCaseId === item.id ? 'border-cyan-400/70' : 'border-slate-800'
          }`}
        >
          <h3 className="text-base font-semibold text-slate-100">{item.title}</h3>
          <div className="mt-2 flex items-center gap-2 text-xs">
            <span className="rounded-md border border-slate-700 px-2 py-1 text-slate-300">{item.difficulty}</span>
            <span className="rounded-md border border-slate-700 px-2 py-1 text-cyan-300">{item.status}</span>
          </div>
        </button>
      ))}
    </div>
  )
}

export function CaseSummary({ score, elapsed }) {
  return (
    <div className="space-y-3 text-sm text-slate-300">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <p className="text-xs uppercase tracking-[0.15em] text-slate-400">Score</p>
          <p className="mt-1 text-2xl font-semibold text-cyan-300">{score}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <p className="text-xs uppercase tracking-[0.15em] text-slate-400">Time</p>
          <p className="mt-1 text-2xl font-semibold text-cyan-300">{elapsed}</p>
        </div>
      </div>
      <div className="rounded-xl border border-violet-400/40 bg-violet-500/10 p-4">
        <p className="mb-1 text-xs uppercase tracking-[0.15em] text-violet-300">Your Approach vs Optimal Query</p>
        <p className="text-slate-200">You filtered unauthorized entries correctly. The optimal query also uses a CTE to isolate first access per employee before joining metadata for performance.</p>
      </div>
    </div>
  )
}
