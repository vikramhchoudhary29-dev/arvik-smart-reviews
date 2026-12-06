'use client';
import { useEffect, useState, useCallback } from 'react';
import { Shell, api } from './admin';
import { money, rupeesToPaise } from '@/lib/subscription-model';
import { standProductName, type Plan } from '@/lib/plan-model';
type Business = { id: string; name: string; planId: string | null };
const empty = {
  name: '',
  description: '',
  firstYear: '',
  renewal: '',
  includedStands: '2',
  includedOutlets: '1',
  features: '',
  active: true,
};
export default function PlansPage() {
  return (
    <Shell section="plans">
      <PlansManager />
    </Shell>
  );
}
export function PlansManager() {
  const [data, setData] = useState<{ plans: Plan[]; businesses: Business[] } | null>(null),
    [form, setForm] = useState(empty),
    [id, setId] = useState(''),
    [selected, setSelected] = useState(''),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [notice, setNotice] = useState('');
  const load = useCallback(async () => {
    const next = await api<{ plans: Plan[]; businesses: Business[] }>('/api/admin/plans');
    setData(next);
  }, []);
  useEffect(() => {
    setSelected(new URLSearchParams(location.search).get('businessId') || '');
    let live = true;
    api<{ plans: Plan[]; businesses: Business[] }>('/api/admin/plans')
      .then((next) => {
        if (live) setData(next);
      })
      .catch((e) => {
        if (live) setError(e.message);
      });
    return () => {
      live = false;
    };
  }, []);
  async function run(body: unknown, message: string) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await api('/api/admin/plans', 'POST', body);
      await load();
      setNotice(message);
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  const business = data?.businesses.find((b) => b.id === selected);
  function edit(plan: Plan) {
    setId(plan.id);
    setForm({
      name: plan.name,
      description: plan.description,
      firstYear: String(plan.firstYearPaise / 100),
      renewal: String(plan.renewalPaise / 100),
      includedStands: String(plan.includedStands),
      includedOutlets: String(plan.includedOutlets),
      features: plan.features,
      active: plan.active,
    });
    setNotice('');
    document.getElementById('plan-editor')?.scrollIntoView();
  }
  return (
    <>
      <p className="eyebrow">YOUR PACKAGES</p>
      <h1>Plans & pricing</h1>
      <p className="muted">
        Edit a package once. Its latest name, prices and inclusions appear for every assigned
        business on refresh. Existing yearly terms and payment records keep their agreed amounts.
      </p>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}
      {!data ? (
        <div className="skeleton" role="status">
          Loading plans…
        </div>
      ) : (
        <>
          <section className="panel">
            <h2>Assign a business plan</h2>
            <div className="form-grid">
              <label>
                Business for plan assignment
                <select
                  disabled={busy}
                  value={selected}
                  onChange={(e) => setSelected(e.target.value)}
                >
                  <option value="">Select a business</option>
                  {data.businesses.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </label>
              {business && (
                <label>
                  Assigned package
                  <select
                    disabled={busy}
                    value={business.planId || ''}
                    onChange={(e) =>
                      void run(
                        {
                          action: 'assign',
                          businessId: business.id,
                          planId: e.target.value || null,
                        },
                        'Business plan updated. Existing billing history preserved.',
                      )
                    }
                  >
                    <option value="">No assigned plan / custom billing</option>
                    {data.plans
                      .filter((p) => p.active || p.id === business.planId)
                      .map((p) => (
                        <option key={p.id} value={p.id} disabled={!p.active}>
                          {p.name}
                          {!p.active ? ' (archived)' : ''}
                        </option>
                      ))}
                  </select>
                </label>
              )}
            </div>
            <p className="small muted">
              Changing a plan does not charge the business, create a subscription, provision stands
              or change existing payments. Add the yearly term in Subscriptions.
            </p>
          </section>
          <div className="plan-grid">
            {data.plans.map((plan) => (
              <article className="panel plan-card" key={plan.id}>
                <div className="row">
                  <h2>{plan.name}</h2>
                  <span className="small muted">{plan.active ? 'Available' : 'Archived'}</span>
                </div>
                <p className="plan-price">
                  {money(plan.firstYearPaise)}
                  <span> / first year</span>
                </p>
                <p>Renewal {money(plan.renewalPaise)} / year</p>
                <p>
                  {plan.includedStands} {standProductName}
                  <br />
                  Up to {plan.includedOutlets} outlets
                </p>
                <p className="muted">{plan.description}</p>
                <ul>
                  {plan.features
                    .split('\n')
                    .filter(Boolean)
                    .map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                </ul>
                <p className="small muted">
                  {data.businesses.filter((b) => b.planId === plan.id).length} assigned businesses
                </p>
                <button disabled={busy} onClick={() => edit(plan)}>
                  Edit {plan.name}
                </button>
              </article>
            ))}
          </div>
          {!data.plans.length && (
            <p className="panel">No packages yet. Create your first plan below.</p>
          )}
        </>
      )}
      <form
        id="plan-editor"
        className="panel plan-editor"
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            const values = {
              name: form.name,
              description: form.description,
              firstYearPaise: rupeesToPaise(form.firstYear),
              renewalPaise: rupeesToPaise(form.renewal),
              includedStands: Number(form.includedStands),
              includedOutlets: Number(form.includedOutlets),
              features: form.features,
              active: form.active,
            };
            if (
              await run(
                { action: 'save', ...(id ? { id } : {}), values },
                'Plan saved. All assigned businesses receive the updated plan details on refresh.',
              )
            ) {
              setId('');
              setForm(empty);
            }
          } catch (e) {
            setError((e as Error).message);
          }
        }}
      >
        <h2>{id ? 'Edit package' : 'Create package'}</h2>
        <fieldset disabled={busy}>
          <div className="form-grid">
            <label>
              Plan name
              <input
                required
                maxLength={80}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </label>
            <label>
              First-year price (INR)
              <input
                required
                inputMode="decimal"
                value={form.firstYear}
                onChange={(e) => setForm({ ...form, firstYear: e.target.value })}
              />
            </label>
            <label>
              Renewal price (INR)
              <input
                required
                inputMode="decimal"
                value={form.renewal}
                onChange={(e) => setForm({ ...form, renewal: e.target.value })}
              />
            </label>
            <label>
              Included stands
              <input
                required
                type="number"
                min={0}
                max={1000}
                value={form.includedStands}
                onChange={(e) => setForm({ ...form, includedStands: e.target.value })}
              />
            </label>
            <label>
              Included outlets
              <input
                required
                type="number"
                min={1}
                max={50}
                value={form.includedOutlets}
                onChange={(e) => setForm({ ...form, includedOutlets: e.target.value })}
              />
            </label>
          </div>
          <label>
            Short description
            <textarea
              maxLength={500}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </label>
          <label>
            Features (one per line)
            <textarea
              rows={5}
              maxLength={2000}
              value={form.features}
              onChange={(e) => setForm({ ...form, features: e.target.value })}
            />
          </label>
          <label>
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
            />{' '}
            Available for new assignments
          </label>
          <p className="small muted">
            Archiving preserves assignments and history. Package counts describe commercial
            inclusions; they do not delete or automatically restrict existing stands/outlets.
            Renewal includes continued service with existing stands. State taxes, shipping and
            replacement terms in your quotation.
          </p>
          <div className="actions">
            <button className="primary">Save plan</button>
            {id && (
              <button
                type="button"
                onClick={() => {
                  setId('');
                  setForm(empty);
                }}
              >
                Cancel edit
              </button>
            )}
          </div>
        </fieldset>
      </form>
    </>
  );
}
