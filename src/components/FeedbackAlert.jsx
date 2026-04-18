import { CheckCircle2, AlertTriangle } from 'lucide-react'

export default function FeedbackAlert({ type, message }) {
  const variant = type === 'success' ? 'success' : type === 'error' ? 'error' : 'info'
  const styleMap = {
    success: 'border-emerald-400/40 bg-emerald-500/10 text-emerald-100',
    error: 'border-rose-400/40 bg-rose-500/10 text-rose-100',
    info: 'border-amber-400/40 bg-amber-500/10 text-amber-100',
  }
  const titleMap = {
    success: 'Progress logged.',
    error: 'Action required.',
    info: 'Field update.',
  }

  return (
    <section
      className={`rounded-2xl border px-4 py-3 text-sm ${styleMap[variant]}`}
    >
      <div className="flex items-center gap-2 font-medium">
        {variant === 'success' ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
        <span>{titleMap[variant]}</span>
      </div>
      <p className="mt-1 text-xs text-slate-200">{message}</p>
    </section>
  )
}
