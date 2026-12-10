'use client';
import { readApiResponse } from '@/lib/api-response';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import { googleReviewUrl } from '@/lib/validation';
import { copyAndContinue } from '@/lib/copy-continue';
type Outlet = {
  id: string;
  name: string;
  category: string;
  aspects: string[];
  menuItems?: string[];
  experiencePrompt: string;
  staffEnabled: boolean;
  staffQuestion: string;
  staff: { id: string; name: string; role: string }[];
};
type Data = {
  outlets?: Outlet[];
  defaultOutletId?: string | null;
  businessName: string;
  location: string;
  experiencePrompt: string;
  staffEnabled: boolean;
  staffQuestion: string;
  staff: { id: string; name: string; role: string }[];
  category: string;
  logo: string;
  coverImage: string;
  description: string;
  welcomeMessage: string;
  brandColor: string;
  googleReviewUrl: string;
  aspects: string[];
  menuItems?: string[];
};
export default function ReviewPage() {
  const { code } = useParams<{ code: string }>();
  const [data, setData] = useState<Data | null>(null),
    [error, setError] = useState(''),
    [aspects, setAspects] = useState<string[]>([]),
    [sentiment, setSentiment] = useState('neutral'),
    [notes, setNotes] = useState(''),
    [outletId, setOutletId] = useState(''),
    [staffId, setStaffId] = useState(''),
    [step, setStep] = useState<1 | 2>(1),
    [hasGenerated, setHasGenerated] = useState(false),
    [draft, setDraft] = useState(''),
    [busy, setBusy] = useState(false),
    [fallback, setFallback] = useState(false),
    [status, setStatus] = useState('');
  const variation = useRef(0),
    visit = useRef(''),
    textarea = useRef<HTMLTextAreaElement>(null),
    heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: 'start' });
  }, [step]);
  const event = (type: string, id = crypto.randomUUID(), selectedOutlet = outletId) => {
    void fetch('/api/public/stand/' + encodeURIComponent(code) + '/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type,
        eventId: id,
        ...(selectedOutlet ? { outletId: selectedOutlet } : {}),
      }),
      keepalive: true,
    }).catch(() => {});
  };
  useEffect(() => {
    let cancelled = false;
    fetch('/api/public/stand/' + encodeURIComponent(code))
      .then(async (r) => {
        const j = await readApiResponse<Data>(r, 'public');
        if (!cancelled) {
          setData(j);
          const selectedOutlet =
            j.defaultOutletId || (j.outlets?.length === 1 ? j.outlets[0].id : '');
          setOutletId(selectedOutlet);
          if (!visit.current) {
            visit.current = crypto.randomUUID();
            event('PAGE_VIEW', visit.current, selectedOutlet);
          }
        }
      })
      .catch((e) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [code]);
  async function generate() {
    setBusy(true);
    setError('');
    try {
      const r = await fetch('/api/public/stand/' + code + '/suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          aspects,
          ...(outletId ? { outletId } : {}),
          ...(staffId ? { staffId } : {}),
          sentiment,
          notes,
          variation: variation.current,
          eventId: crypto.randomUUID(),
        }),
      });
      const j = await readApiResponse(r, 'public');
      if (
        !Array.isArray(j.suggestions) ||
        !j.suggestions.length ||
        j.suggestions.some((value: unknown) => typeof value !== 'string' || !value.trim())
      )
        throw Error('A draft could not be prepared. Please try again or write your own review.');
      setHasGenerated(true);
      setDraft(j.suggestions[j.suggestions.length - 1]);
      setStep(2);
      variation.current++;
      setFallback(false);
      setStatus('Your draft is ready. Edit it to match your experience.');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function proceed() {
    if (!data) return;
    setBusy(true);
    setError('');
    try {
      await copyAndContinue(draft, data.googleReviewUrl, {
        copy: (t) => navigator.clipboard.writeText(t),
        validate: googleReviewUrl,
        event,
        copied: () => {
          setStatus('Copied. Paste your review on Google.');
          setFallback(true);
        },
        navigate: (u) => window.location.assign(u),
      });
    } catch {
      setFallback(true);
      setError(
        'Could not copy or open Google. Your text is still here. Select it and copy manually, or continue without copying.',
      );
    } finally {
      setBusy(false);
    }
  }
  const experience = data?.outlets?.find((o) => o.id === outletId) || data;
  const menuItems = experience?.menuItems || [];
  const selectedMenuItem = aspects.find((a) => menuItems.includes(a)) || '';
  const brand = data?.brandColor || '#059669';
  const rgb = [1, 3, 5]
    .map((i) => parseInt(brand.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const ink = rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722 > 0.179 ? '#111827' : '#ffffff';
  return (
    <main
      className="customer-page review-simple"
      style={{ '--brand': brand, '--brand-ink': ink } as React.CSSProperties}
    >
      <div className="customer-container">
        {!data ? (
          <section className="customer-card">
            {error ? (
              <>
                <p role="alert" className="error">
                  {error}
                </p>
                <button onClick={() => window.location.reload()}>Try again</button>
              </>
            ) : (
              <div className="customer-loading" role="status">
                Loading your experience…
                <div />
                <div />
              </div>
            )}
          </section>
        ) : (
          <>
            <header className="customer-brand">
              {data.coverImage && <img className="customer-cover" src={data.coverImage} alt="" />}
              <div className="customer-identity">
                {data.logo ? (
                  <img
                    className="customer-logo"
                    src={data.logo}
                    alt={data.businessName + ' logo'}
                  />
                ) : (
                  <div className="customer-monogram" aria-hidden="true">
                    {data.businessName.slice(0, 1).toUpperCase()}
                  </div>
                )}
                <h1>{data.businessName}</h1>
                <p className="customer-kicker">
                  {data.category.replaceAll('_', ' ')}
                  {data.location ? ' · ' + data.location : ''}
                </p>
              </div>
              <p className="customer-welcome">
                {data.welcomeMessage || 'Thank you for visiting. Tell us about your experience.'}
              </p>
              {data.description && <p className="customer-about">{data.description}</p>}
            </header>
            <nav className="review-steps" aria-label="Review steps">
              <button
                disabled={busy}
                aria-current={step === 1 ? 'step' : undefined}
                onClick={() => {
                  setStep(1);
                  setError('');
                }}
              >
                <span>1</span>Your experience
              </button>
              <button
                disabled={busy}
                aria-current={step === 2 ? 'step' : undefined}
                onClick={() => {
                  setStep(2);
                  setError('');
                }}
              >
                <span>2</span>Review &amp; share
              </button>
            </nav>
            {step === 1 ? (
              <section
                className="customer-card review-workspace"
                aria-labelledby="experience-heading"
              >
                <p className="customer-step">STEP 1 OF 2</p>
                <h2 ref={heading} tabIndex={-1} id="experience-heading">
                  Tell us about your visit.
                </h2>
                <p className="customer-description">
                  Positive, mixed or critical—share what you actually experienced.
                </p>
                {error && (
                  <p role="alert" className="error">
                    {error}
                  </p>
                )}
                <fieldset disabled={busy}>
                  {(data.outlets?.length || 0) > 1 && (
                    <label>
                      Which outlet did you visit?
                      <select
                        value={outletId}
                        onChange={(e) => {
                          setOutletId(e.target.value);
                          setAspects([]);
                          setStaffId('');
                          setDraft('');
                          setHasGenerated(false);
                          setFallback(false);
                          setError('');
                          setStatus('');
                          variation.current = 0;
                        }}
                      >
                        <option value="">General business experience</option>
                        {data.outlets!.map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  {data.outlets?.length === 1 && (
                    <p className="customer-hint">Experience at {data.outlets[0].name}</p>
                  )}
                  <label>
                    How was your experience?
                    <select value={sentiment} onChange={(e) => setSentiment(e.target.value)}>
                      <option value="positive">Positive</option>
                      <option value="neutral">Neutral / mixed</option>
                      <option value="critical">Critical</option>
                    </select>
                  </label>
                  <fieldset>
                    <legend>What would you like to describe?</legend>
                    <p className="customer-hint">Choose up to 6 topics you actually experienced.</p>
                    {menuItems.length > 0 && (
                      <label>
                        Dish, drink or service (optional)
                        <select
                          aria-label="Dish, drink or service (optional)"
                          value={selectedMenuItem}
                          disabled={!selectedMenuItem && aspects.length >= 6}
                          onChange={(e) =>
                            setAspects((v) => [
                              ...v.filter((a) => !menuItems.includes(a)),
                              ...(e.target.value ? [e.target.value] : []),
                            ])
                          }
                        >
                          <option value="">Choose only what you tried or used</option>
                          {menuItems.map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                    <div className="chips">
                      {experience!.aspects
                        .filter((a) => !menuItems.includes(a))
                        .map((a) => (
                          <button
                            type="button"
                            key={a}
                            aria-pressed={aspects.includes(a)}
                            disabled={!aspects.includes(a) && aspects.length >= 6}
                            onClick={() =>
                              setAspects((v) =>
                                v.includes(a) ? v.filter((x) => x !== a) : [...v, a],
                              )
                            }
                          >
                            {a}
                          </button>
                        ))}
                    </div>
                  </fieldset>
                  {experience!.staffEnabled && experience!.staff.length > 0 && (
                    <label>
                      {experience!.staffQuestion} (optional)
                      <select value={staffId} onChange={(e) => setStaffId(e.target.value)}>
                        <option value="">Skip / not sure</option>
                        {experience!.staff.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name}
                            {m.role ? ' · ' + m.role : ''}
                          </option>
                        ))}
                      </select>
                      <span className="customer-hint">
                        Select only someone you personally interacted with.
                      </span>
                    </label>
                  )}
                  <label>
                    Your own words (optional)
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={2}
                      maxLength={1500}
                      placeholder="Anything you would like to add?"
                    />
                  </label>
                  <button
                    className="primary full"
                    type="button"
                    disabled={busy || (!aspects.length && !notes.trim())}
                    onClick={generate}
                  >
                    {busy ? 'Preparing your draft…' : 'Create my review draft'}
                  </button>
                  <button
                    className="review-text-action full"
                    type="button"
                    onClick={() => {
                      if (!draft) setDraft(notes);
                      setStep(2);
                      setError('');
                      setStatus('Write in your own words.');
                    }}
                  >
                    Write my own review
                  </button>
                </fieldset>
              </section>
            ) : (
              <section className="customer-card review-workspace" aria-labelledby="draft-heading">
                <p className="customer-step">STEP 2 OF 2</p>
                <h2 ref={heading} tabIndex={-1} id="draft-heading">
                  Make it yours.
                </h2>
                <p className="customer-description">Check your words, then copy and open Google.</p>
                {error && (
                  <p role="alert" className="error">
                    {error}
                  </p>
                )}
                <label>
                  Your review — freely editable
                  <textarea
                    ref={textarea}
                    disabled={busy}
                    value={draft}
                    onChange={(e) => {
                      setDraft(e.target.value);
                      setStatus('');
                      setFallback(false);
                    }}
                    maxLength={3000}
                    rows={6}
                    placeholder="Write your honest experience here."
                  />
                </label>
                <div className="review-draft-actions">
                  <button
                    disabled={busy}
                    onClick={() => {
                      setStep(1);
                      setError('');
                    }}
                  >
                    Edit experience
                  </button>
                  {hasGenerated && (
                    <button disabled={busy} onClick={generate}>
                      Another draft
                    </button>
                  )}
                </div>
                {hasGenerated && (
                  <p className="customer-hint">
                    “Another draft” replaces the text above. You can edit freely.
                  </p>
                )}
                <button className="primary full" disabled={busy || !draft.trim()} onClick={proceed}>
                  {busy ? 'Please wait…' : 'Copy & Continue to Google'}
                </button>
                <p className="customer-hint">
                  On Google, paste your text, choose your rating and submit. Google may ask you to
                  sign in.
                </p>
                <p role="status" aria-live="polite">
                  {status}
                </p>
                {fallback && (
                  <div className="customer-fallback">
                    <button
                      onClick={() => {
                        textarea.current?.focus();
                        textarea.current?.select();
                      }}
                    >
                      Select text for manual copy
                    </button>
                    <a
                      className="button"
                      href={data.googleReviewUrl}
                      onClick={() => event('GOOGLE_LINK_CLICK')}
                    >
                      Open Google Reviews
                    </a>
                  </div>
                )}
              </section>
            )}
            <div className="customer-direct">
              <a href={data.googleReviewUrl} onClick={() => event('GOOGLE_LINK_CLICK')}>
                Prefer to write directly on Google?
              </a>
              <p>Suggestions are optional. You decide what to publish.</p>
            </div>
            <p className="review-privacy">
              We count page actions and optional staff selections, not published reviews. Your
              review text is not saved.
            </p>
          </>
        )}
        <footer className="customer-footer">
          Powered by{' '}
          <a
            href="https://www.arvikdigital.in/smart-reviews"
            target="_blank"
            rel="noopener noreferrer"
          >
            Arvik Smart Reviews
          </a>
        </footer>
      </div>
    </main>
  );
}
