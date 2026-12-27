import { useState } from 'react';
import { Layout } from './components/Layout';
import { BarcodeLookup } from './components/BarcodeLookup';
const PAGES: Record<string, () => JSX.Element> = { Dashboard: DashboardPage, Products: ProductsPage, Stock: StockPage,
  Orders: OrdersPage, Picking: PickingPage, Locations: LocationsPage, 'Purchase Orders': PurchaseOrdersPage,
  'Cycle Counts': CycleCountsPage, Reports: ReportsPage, Audit: AuditPage };
export default function App() {
  const [page, setPage] = useState('Dashboard');
  const [signedIn, setSignedIn] = useState(Boolean(localStorage.getItem('warehouse-token')));
  if (!signedIn) return <LoginPage onLogin={() => setSignedIn(true)} />;
  const Page = PAGES[page] ?? DashboardPage;
  return <Layout page={page} onNavigate={setPage}><BarcodeLookup /><Page /></Layout>;
}
