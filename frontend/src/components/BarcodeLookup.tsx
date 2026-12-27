import { useState } from 'react';
import { warehouseApi } from '../api/client';
import type { Product } from '../types';
/** Scanner-friendly: hardware scanners type the code then press Enter. */
export function BarcodeLookup() {
  const [code, setCode] = useState(''); const [result, setResult] = useState<Product | null>(null); const [error, setError] = useState('');
  async function search() { setError(''); try { setResult(await warehouseApi.lookup(code) as Product); } catch (e) { setResult(null); setError((e as Error).message); } }
  return (<section className="card"><h2>Barcode / SKU lookup</h2>
    <div className="row"><input value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && search()} placeholder="Scan barcode or type SKU, e.g. SKU-TEA-001" autoFocus />
    <button onClick={search}>Look up</button></div>
    {error && <p className="error">{error}</p>}
    {result && <p><strong>{result.name}</strong> · {result.sku} · barcode {result.barcode} · reorder at {result.reorderPoint}</p>}
  </section>);
}
