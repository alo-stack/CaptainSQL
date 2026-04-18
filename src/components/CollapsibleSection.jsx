import { ChevronDown, Lock, Unlock } from 'lucide-react'
import { useState } from 'react'

export default function CollapsibleSection({
  title,
  icon,
  items,
  newlyUnlocked,
  type = 'default',
  ctaLabel,
  onItemCta,
  lockOpen = false,
}) {
  const [isOpen, setIsOpen] = useState(true)
  const Icon = icon
  const canToggle = !lockOpen

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/55">
      <button
        type="button"
        onClick={canToggle ? () => setIsOpen((prev) => !prev) : undefined}
        disabled={!canToggle}
        className="flex w-full items-center justify-between px-4 py-3 text-left"
      >
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-100">
          <Icon size={16} className="text-cyan-300" />
          {title}
        </span>
        <ChevronDown
          size={16}
          className={`text-slate-400 transition-transform ${isOpen ? '' : '-rotate-90'} ${canToggle ? '' : 'opacity-40'}`}
        />
      </button>

      {isOpen && (
        <div className="space-y-2 border-t border-slate-800 px-4 py-3 text-sm text-slate-300">
          {items.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-950/40 px-3 py-2 text-xs text-slate-400">
              No items available from Supabase.
            </div>
          ) : null}
          {items.map((item) => {
            const isLocked = Boolean(item.locked)
            const isNew = newlyUnlocked === item.id || newlyUnlocked === item.label
            return (
              <div
                key={item.id || item.label}
                className={`rounded-xl border px-3 py-2 transition ${
                  isNew
                    ? 'unlock-glow border-cyan-400/60 bg-cyan-500/10'
                    : 'border-slate-800 bg-slate-950/40'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                    <span className={isLocked ? 'text-slate-500' : 'text-slate-200'}>{item.label}</span>
                  {type === 'hint' ? (
                    isLocked ? (
                      <Lock size={14} className="mt-1 shrink-0 text-slate-500" />
                    ) : (
                      <Unlock size={14} className="mt-1 shrink-0 text-cyan-300" />
                    )
                    ) : ctaLabel && onItemCta ? (
                      <button
                        type="button"
                        onClick={() => onItemCta(item)}
                        className="shrink-0 rounded-lg border border-cyan-400/40 bg-cyan-500/10 px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-cyan-100 transition hover:bg-cyan-500/20 hover:text-cyan-50"
                      >
                        {ctaLabel}
                      </button>
                  ) : null}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
