import { useState } from 'react';
import { warehouseApi } from '../api/client';
export function LoginPage({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState('admin@example.com.au'); const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  async function submit() { try { const r = await warehouseApi.login(email, password);
    localStorage.setItem('warehouse-token', r.token); onLogin(); } catch (e) { setError((e as Error).message); } }
  return (<section className="card login"><h2>Sign in</h2>
    <p className="muted">Demo accounts are listed in the README (synthetic data only).</p>
    <input value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email" />
    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} aria-label="Password" />
    {error && <p className="error">{error}</p>}<button onClick={submit}>Sign in</button></section>);
}
