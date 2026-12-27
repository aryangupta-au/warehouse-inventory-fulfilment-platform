import { useApi, warehouseApi } from '../api/client';
import { StatCard, DataTable, StatusBadge } from '../components/ui';
import type { Order, Product, StockRow } from '../types';

function Shell({ title, blurb, state, children }: {
  title: string; blurb: string;
  state: { loading: boolean; error: string | null };
  children: React.ReactNode;
}) {
  if (state.loading) return <p>Loading {title.toLowerCase()}…</p>;
  if (state.error) return <p className="error">{state.error}</p>;
  return (<section><h2>{title}</h2><p className="muted">{blurb}</p>{children}</section>);
}

const aud = (n: number) => `A$${n.toFixed(2)}`;

export function DashboardPage() {
  const state = useApi(() => warehouseApi.dashboard() as Promise<any>);
  const d = state.data ?? {};
  return (<Shell title="Dashboard" blurb="Stock value, open orders, low-stock alerts and pick accuracy at a glance." state={state}>
    <div className="row">
      <StatCard label="Units on hand" value={d.totalUnits ?? '—'} />
      <StatCard label="Stock value" value={d.stockValueAud ? aud(d.stockValueAud) : '—'} hint="AUD at cost" />
      <StatCard label="Open orders" value={d.openOrders ?? '—'} />
      <StatCard label="Low-stock SKUs" value={d.lowStockCount ?? '—'} hint="at or below reorder point" />
    </div>
    <p className="muted">Pick accuracy: {d.pickAccuracy?.accuracyPct ?? '—'}% · Fulfilment SLA: {d.sla?.slaPct ?? 'no shipped orders yet'}</p>
  </Shell>);
}

export function ProductsPage() {
  const state = useApi(() => warehouseApi.products() as Promise<{ data: Product[] }>);
  const rows = (state.data?.data ?? []).map((p) => ({ ...p, price: aud(p.unitPrice) }));
  return (<Shell title="Products" blurb="Search SKUs and barcodes; reorder points drive low-stock alerts." state={state}>
    <DataTable columns={[
      { key: 'sku', label: 'SKU' }, { key: 'barcode', label: 'Barcode' },
      { key: 'name', label: 'Name' }, { key: 'category', label: 'Category' },
      { key: 'price', label: 'Price' }, { key: 'reorderPoint', label: 'Reorder at' },
    ]} rows={rows as unknown as Record<string, unknown>[]} />
  </Shell>);
}

export function StockPage() {
  const state = useApi(() => warehouseApi.stock() as Promise<{ data: StockRow[] }>);
  return (<Shell title="Stock" blurb="On-hand, reserved and available quantities by bin and lot. Allocation follows FEFO (earliest expiry first)." state={state}>
    <DataTable columns={[
      { key: 'sku', label: 'SKU' }, { key: 'locationCode', label: 'Bin' },
      { key: 'lot', label: 'Lot' }, { key: 'expiry', label: 'Expiry' },
      { key: 'onHand', label: 'On hand' }, { key: 'reserved', label: 'Reserved' },
      { key: 'available', label: 'Available' },
    ]} rows={(state.data?.data ?? []) as unknown as Record<string, unknown>[]} />
  </Shell>);
}

export function OrdersPage() {
  const state = useApi(() => warehouseApi.orders() as Promise<{ data: Order[] }>);
  const orders = state.data?.data ?? [];
  return (<Shell title="Orders" blurb="Allocate, pick, pack and ship through a guarded state machine." state={state}>
    {orders.length === 0 && <p className="muted">No orders yet. Create one via the API to see it here.</p>}
    {orders.map((o) => (
      <article className="card" key={o.id}>
        <strong>{o.id}</strong> · {o.customerName} · {aud(o.total)} <StatusBadge status={o.status} />
        <ul>{o.lines.map((l) => <li key={l.sku}>{l.sku} × {l.qty}</li>)}</ul>
      </article>))}
  </Shell>);
}

export function PickingPage() {
  const state = useApi(() => warehouseApi.orders('allocated') as Promise<{ data: Order[] }>);
  const orders = state.data?.data ?? [];
  return (<Shell title="Picking" blurb="Scan-driven picking against FEFO allocations; wrong SKUs are recorded as pick errors." state={state}>
    {orders.length === 0 && <p className="muted">Nothing allocated for picking right now.</p>}
    {orders.map((o) => (
      <article className="card" key={o.id}><strong>{o.id}</strong> — {o.customerName}
        <ul>{o.lines.flatMap((l) => l.allocations.map((a) => (
          <li key={a.stockId}>{l.sku}: pick {a.qty - a.pickedQty} from lot {a.lot}{a.expiry ? ` (expiry ${a.expiry})` : ''}</li>)))}
        </ul></article>))}
  </Shell>);
}

export function LocationsPage() {
  const state = useApi(() => warehouseApi.locations() as Promise<{ data: any[] }>);
  return (<Shell title="Locations" blurb="Bin capacity and utilisation by zone, aisle and level." state={state}>
    <DataTable columns={[
      { key: 'code', label: 'Bin' }, { key: 'type', label: 'Type' },
      { key: 'capacity', label: 'Capacity' }, { key: 'usedUnits', label: 'Used' },
      { key: 'freeUnits', label: 'Free' }, { key: 'utilisationPct', label: 'Utilisation %' },
    ]} rows={state.data?.data ?? []} />
  </Shell>);
}

export function PurchaseOrdersPage() {
  const state = useApi(() => warehouseApi.purchaseOrders() as Promise<{ data: any[] }>);
  const rows = (state.data?.data ?? []).map((p) => ({ ...p, totalAud: aud(p.total) }));
  return (<Shell title="Purchase Orders" blurb="Supplier orders with partial receipts; reorder suggestions come from low-stock items." state={state}>
    <DataTable columns={[
      { key: 'id', label: 'PO' }, { key: 'supplierId', label: 'Supplier' },
      { key: 'status', label: 'Status' }, { key: 'totalAud', label: 'Total' },
    ]} rows={rows} empty="No purchase orders yet." />
  </Shell>);
}

export function CycleCountsPage() {
  const state = useApi(() => warehouseApi.cycleCounts() as Promise<{ data: any[] }>);
  return (<Shell title="Cycle Counts" blurb="Count a bin, record variances and post adjustments with a reason." state={state}>
    <DataTable columns={[
      { key: 'id', label: 'Count' }, { key: 'locationId', label: 'Bin' },
      { key: 'status', label: 'Status' }, { key: 'createdAt', label: 'Created' },
    ]} rows={state.data?.data ?? []} empty="No cycle counts yet." />
  </Shell>);
}

export function ReportsPage() {
  const state = useApi(() => warehouseApi.valuation() as Promise<any>);
  const v = state.data ?? {};
  return (<Shell title="Reports" blurb="Stock valuation (AUD), pick accuracy and fulfilment SLA." state={state}>
    <div className="row">
      <StatCard label="Stock value" value={v.totalStockValue ? aud(v.totalStockValue) : '—'} />
      <StatCard label="Retail value" value={v.totalRetailValue ? aud(v.totalRetailValue) : '—'} />
      <StatCard label="Total units" value={v.totalUnits ?? '—'} />
    </div>
    <DataTable columns={[
      { key: 'sku', label: 'SKU' }, { key: 'name', label: 'Product' },
      { key: 'onHand', label: 'Units' }, { key: 'stockValue', label: 'Value (A$)' },
    ]} rows={v.byProduct ?? []} />
  </Shell>);
}

export function AuditPage() {
  const state = useApi(() => warehouseApi.audit() as Promise<{ data: any[] }>);
  return (<Shell title="Audit" blurb="Every stock and order mutation, with actor and timestamp." state={state}>
    <DataTable columns={[
      { key: 'at', label: 'When' }, { key: 'actorRole', label: 'Actor role' },
      { key: 'action', label: 'Action' }, { key: 'entity', label: 'Entity' },
      { key: 'entityId', label: 'ID' },
    ]} rows={state.data?.data ?? []} empty="No audit entries yet." />
  </Shell>);
}
