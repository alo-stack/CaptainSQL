export default function SqlEditor({ value, onChange, disabled }) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-950/70">
      <div className="border-b border-slate-800 px-4 py-2 text-xs uppercase tracking-[0.15em] text-slate-400">
        SQL Editor
      </div>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        placeholder="-- Write your SQL query here"
        className="monaco-like min-h-[230px] w-full resize-y rounded-b-2xl bg-transparent px-4 py-4 text-sm leading-relaxed text-cyan-50 outline-none placeholder:text-slate-500 disabled:opacity-75"
      />
    </section>
  )
}
