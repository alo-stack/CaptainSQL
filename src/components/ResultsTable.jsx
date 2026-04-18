export default function ResultsTable({ columns, rows }) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-950/60">
      <div className="border-b border-slate-800 px-4 py-2 text-xs uppercase tracking-[0.15em] text-slate-400">
        Query Results
      </div>
      <div className="max-h-[260px] overflow-auto">
        <table className="w-full min-w-[680px] border-collapse text-left text-sm">
          <thead className="sticky top-0 bg-slate-900/95 text-slate-300">
            <tr>
              {columns.map((column) => (
                <th key={column} className="px-4 py-3 font-semibold capitalize">
                  {column.replace('_', ' ')}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={`row-${index}`} className="border-t border-slate-800 text-slate-200">
                {columns.map((column) => (
                  <td key={`${column}-${index}`} className="px-4 py-3 text-xs md:text-sm">
                    {row[column]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
