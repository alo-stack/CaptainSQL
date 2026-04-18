import { BadgeCheck, Clock3, Trophy } from 'lucide-react'

function StatItem({ icon, label, value }) {
  const Icon = icon

  return (
    <div className="inline-flex items-center gap-2 rounded-xl border border-slate-800/80 bg-slate-900/60 px-3 py-2 text-xs text-slate-300">
      <Icon size={14} className="text-cyan-300" />
      <span className="text-slate-400">{label}</span>
      <span className="font-semibold text-slate-100">{value}</span>
    </div>
  )
}

export default function TopNav({ caseName, score, elapsed }) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-slate-950/85 px-4 py-3 backdrop-blur-md md:px-6">
      <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="h-10 w-10 rounded-2xl border border-cyan-500/40 bg-cyan-500/10 p-2 text-cyan-300">
            <BadgeCheck size={24} />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-wide text-slate-100">CaptainSQL</p>
            <p className="text-xs text-slate-400">{caseName}</p>
          </div>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <StatItem icon={Trophy} label="Score" value={score} />
          <StatItem icon={Clock3} label="Elapsed" value={elapsed} />
        </div>

        <div className="h-10 w-10 rounded-2xl border border-violet-400/30 bg-violet-500/20" aria-label="Profile placeholder" />
      </div>
    </header>
  )
}
