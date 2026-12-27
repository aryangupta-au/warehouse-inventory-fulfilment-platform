import type { ReactNode } from 'react';
const NAV = ['Dashboard', 'Products', 'Stock', 'Orders', 'Picking', 'Locations', 'Purchase Orders', 'Cycle Counts', 'Reports', 'Audit'];
export function Layout({ page, onNavigate, children }: { page: string; onNavigate: (p: string) => void; children: ReactNode }) {
  return (<div className="shell">
    <aside><h1>Warehouse Ops</h1><p className="muted">Inventory &amp; fulfilment (sample data)</p>
      <nav>{NAV.map((n) => <button key={n} className={n === page ? 'active' : ''} onClick={() => onNavigate(n)}>{n}</button>)}</nav>
    </aside><main>{children}</main></div>);
}
