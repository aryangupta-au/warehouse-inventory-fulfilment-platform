export function StatCard({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return <section className="card stat"><span>{label}</span><strong>{value}</strong>{hint && <small>{hint}</small>}</section>;
}

export function DataTable<T extends Record<string, unknown>>({ columns, rows, empty = 'Nothing to show yet.' }:
  { columns: { key: string; label: string }[]; rows: T[]; empty?: string }) {
  if (!rows.length) return <p className="muted">{empty}</p>;
  return (<table><thead><tr>{columns.map((c) => <th key={c.key}>{c.label}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i}>{columns.map((c) => <td key={c.key}>{String(r[c.key] ?? '—')}</td>)}</tr>)}</tbody></table>);
}

export function StatusBadge({ status }: { status: string }) {
  return <span className={`badge badge-${status}`}>{status.replace(/-/g, ' ')}</span>;
}

