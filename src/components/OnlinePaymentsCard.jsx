// Settings → Integrations → Online payments.
// Lets a business connect ITS OWN Stripe account so customers can pay invoices by card.
// The server decides whether this is offered at all (GET /payments/status → available);
// when it is not, this card renders nothing.
import { useState, useEffect } from 'react';
import { useAuth }  from '../lib/AuthContext';
import { useToast } from '../lib/ToastContext';
import { api }      from '../lib/api';

export default function OnlinePaymentsCard() {
  const { org } = useAuth();
  const toast   = useToast();
  const [st, setSt]     = useState(null);     // null = loading
  const [busy, setBusy] = useState(false);
  const [err, setErr]   = useState('');

  async function load() {
    if (!org?.id) return;
    try {
      const r = await api.get(`/orgs/${org.id}/payments/status`);
      setSt(r?.data ?? r ?? { available: false });
    } catch { setSt({ available: false }); }
  }
  useEffect(() => { setSt(null); load(); }, [org?.id]);

  async function connect() {
    setBusy(true); setErr('');
    try {
      const r   = await api.post(`/orgs/${org.id}/payments/connect`, {});
      const url = r?.data?.url ?? r?.url;
      if (!url) throw new Error('Stripe did not return a sign-up page. Please try again.');
      window.location.href = url;            // Stripe's own page; it sends them back here afterwards
    } catch (e) { setErr(e.message || 'Could not start the Stripe setup.'); setBusy(false); }
  }

  async function disconnect() {
    if (!window.confirm('Turn off online payments for this company? Invoices will go out without a Pay now button. Your Stripe account itself is not closed.')) return;
    setBusy(true); setErr('');
    try {
      await api.post(`/orgs/${org.id}/payments/disconnect`, {});
      toast?.success?.('Online payments turned off');
      await load();
    } catch (e) { setErr(e.message || 'Could not turn off online payments.'); }
    finally { setBusy(false); }
  }

  if (!st || !st.available) return null;

  const canManage = !!st.canManage;
  const line = !st.connected
    ? 'Let customers pay your invoices online by card. The money goes straight to your own Stripe account and on to your bank. Stripe charges its usual card fee; MountainTop Ledger adds nothing.'
    : !st.ready
      ? 'Almost there. Stripe still needs a few details before you can take card payments.'
      : 'Connected. Invoice emails now include a Pay now button, and paid invoices are recorded in your books automatically.';

  return (
    <div style={{ border:'0.5px solid var(--color-border-tertiary)', borderRadius:10, padding:'16px 18px' }}>
      <div style={{ display:'flex', alignItems:'center', gap:12 }}>
        <div style={{ width:40, height:40, borderRadius:8, background:'#635BFF', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', flexShrink:0 }}>
          <i className="ti ti-credit-card" style={{ fontSize:20 }} />
        </div>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:14, fontWeight:600 }}>
            Online payments
            {st.connected && (
              <span style={{ marginLeft:8, fontSize:11, fontWeight:600, padding:'2px 8px', borderRadius:999,
                background: st.ready ? '#E6F4EA' : '#FBEEDC', color: st.ready ? '#176B4C' : '#A35200' }}>
                {st.ready ? 'On' : 'Setup not finished'}
              </span>
            )}
          </div>
          <div style={{ fontSize:12, color:'var(--color-text-tertiary)', marginTop:2 }}>{line}</div>
        </div>
        {canManage ? (
          !st.connected ? <button className="btn-primary" style={{ fontSize:12 }} disabled={busy} onClick={connect}>{busy ? '…' : 'Connect with Stripe'}</button>
          : !st.ready   ? <button className="btn-primary" style={{ fontSize:12 }} disabled={busy} onClick={connect}>{busy ? '…' : 'Finish setup'}</button>
          :               <button className="btn-secondary" style={{ fontSize:12 }} disabled={busy} onClick={disconnect}>{busy ? '…' : 'Turn off'}</button>
        ) : (
          <span style={{ fontSize:11, color:'var(--color-text-tertiary)' }}>Admin only</span>
        )}
      </div>
      {st.connected && st.ready && (
        <div style={{ fontSize:12, color:'var(--color-text-tertiary)', marginTop:10, paddingLeft:52 }}>
          Payouts, refunds and card disputes are managed in your{' '}
          <a href="https://dashboard.stripe.com" target="_blank" rel="noreferrer" style={{ color:'var(--color-text-secondary)' }}>Stripe dashboard</a>.
        </div>
      )}
      {err && <div style={{ fontSize:12, color:'#A3302A', marginTop:10, paddingLeft:52 }}>{err}</div>}
    </div>
  );
}
