import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { journeySteps, type Journey, type Step } from './steps';

type Route = { type: 'start' } | { type: 'step'; journey: Journey; number: number } | { type: 'done'; journey: Journey };
const imageUrl = (image: string) => `/assets/${image}`;

function readRoute(): Route {
  const hash = window.location.hash || '#/';
  const match = /^#\/j([12])\/(\d+|done)$/.exec(hash);
  if (!match) return { type: 'start' };
  const journey = Number(match[1]) as Journey;
  if (match[2] === 'done') return { type: 'done', journey };
  const number = Number(match[2]);
  return number >= 1 && number <= journeySteps(journey).length ? { type: 'step', journey, number } : { type: 'start' };
}

function completedJourneys(): Journey[] {
  try {
    const value = JSON.parse(sessionStorage.getItem('scout-completed') || '[]');
    return Array.isArray(value) ? value.filter((v): v is Journey => v === 1 || v === 2) : [];
  } catch { return []; }
}

export function App() {
  const [route, setRoute] = useState<Route>(readRoute);
  const [completed, setCompleted] = useState<Journey[]>(completedJourneys);
  const [fading, setFading] = useState(false);
  const [shake, setShake] = useState(false);
  const [selected, setSelected] = useState<Journey | null>(null);
  const [scale, setScale] = useState(1);
  const stageRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const shakeTimerRef = useRef<number | undefined>(undefined);

  const go = useCallback((path: string) => {
    window.clearTimeout(timerRef.current);
    setFading(true);
    timerRef.current = window.setTimeout(() => {
      if (window.location.hash === path) setRoute(readRoute());
      else window.location.hash = path;
      setFading(false);
      setShake(false);
    }, 200);
  }, []);

  useEffect(() => {
    const update = () => { setRoute(readRoute()); setFading(false); };
    window.addEventListener('hashchange', update);
    return () => { window.removeEventListener('hashchange', update); window.clearTimeout(timerRef.current); window.clearTimeout(shakeTimerRef.current); };
  }, []);

  const finish = useCallback((journey: Journey) => {
    setCompleted(previous => {
      const next = [...new Set([...previous, journey])] as Journey[];
      sessionStorage.setItem('scout-completed', JSON.stringify(next));
      return next;
    });
    go(`#/j${journey}/done`);
  }, [go]);

  const back = useCallback(() => {
    if (route.type === 'step') go(route.number === 1 ? '#/' : `#/j${route.journey}/${route.number - 1}`);
    else if (route.type === 'done') go(`#/j${route.journey}/${journeySteps(route.journey).length}`);
  }, [go, route]);

  const next = useCallback(() => {
    if (route.type !== 'step') return;
    if (route.number === journeySteps(route.journey).length) finish(route.journey);
    else go(`#/j${route.journey}/${route.number + 1}`);
  }, [route, go, finish]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.target instanceof HTMLInputElement) return;
      if (event.key === 'ArrowLeft') { event.preventDefault(); back(); }
      if (event.key === 'ArrowRight') { event.preventDefault(); next(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [back, next]);

  useEffect(() => {
    const container = stageRef.current;
    if (!container || route.type !== 'step') return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setScale(Math.min(width / 1440, height / 900, 1));
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [route.type]);

  useEffect(() => {
    if (route.type !== 'step') return;
    const list = journeySteps(route.journey);
    const nextStep = list[route.number];
    if (!nextStep) return;
    const preload = new Image();
    preload.src = imageUrl(nextStep.image);
  }, [route]);

  const miss = () => {
    if (route.type !== 'step') return;
    const step = journeySteps(route.journey)[route.number - 1];
    if (!step.hotspot) return;
    setShake(false);
    window.clearTimeout(shakeTimerRef.current);
    requestAnimationFrame(() => setShake(true));
    shakeTimerRef.current = window.setTimeout(() => setShake(false), 200);
  };

  if (route.type === 'start') return (
    <main className={`landing transition ${fading ? 'is-fading' : ''}`}>
      <div className="landing-inner">
        <div className="brand-mark">S</div>
        <p className="eyebrow">MEET YOUR CRM HELPER</p>
        <h1>Scout</h1>
        <p className="intro">A CRM with an AI helper that finds who to call, and helps you win the call.</p>
        <h2>Pick a journey to explore</h2>
        <div className="journeys">
          {([1, 2] as Journey[]).map(journey => (
            <button className={`journey-card ${selected === journey ? 'selected' : ''}`} key={journey} onFocus={() => setSelected(journey)} onClick={() => { setSelected(journey); go(`#/j${journey}/1`); }}>
              <span className="card-copy">
                <strong>{journey === 1 ? 'Journey 1 · Finding who to call' : 'Journey 2 · Winning the Puma call'}</strong>
                <span>{journey === 1 ? 'Monday morning. Ravi is behind on his target. Scout finds 10 likely buyers, writes the emails, and warns him when Puma replies.' : 'Thursday to Friday. Ravi joins the Puma call with Scout beside him. It helps with the price question, then prepares the quote that gets signed.'}</span>
              </span>
              <span className="card-arrow" aria-hidden="true">↗</span>
            </button>
          ))}
        </div>
      </div>
    </main>
  );

  if (route.type === 'done') {
    const other = route.journey === 1 ? 2 : 1;
    const both = completed.includes(1) && completed.includes(2);
    return (
      <main className={`completion transition ${fading ? 'is-fading' : ''}`}>
        <div className="completion-card">
          <div className="success-icon" aria-hidden="true">✓</div>
          <p className="eyebrow">SCOUT · WALKTHROUGH</p>
          <h1>{both ? 'You have seen both journeys' : `Journey ${route.journey} complete`}</h1>
          <p>{both ? 'You saw how Scout helps Ravi find buyers and win the Puma call.' : route.journey === 1 ? 'Scout helped Ravi find likely buyers, send the emails, and spot Puma’s reply.' : 'Scout helped Ravi answer the price question and send a quote that got signed.'}</p>
          <div className="completion-actions">
            {both ? <>
              <button className="primary" onClick={() => go('#/j1/1')}>Replay Journey 1 <span aria-hidden="true">→</span></button>
              <button className="secondary-pill" onClick={() => go('#/j2/1')}>Replay Journey 2</button>
            </> : <button className="primary" onClick={() => go(`#/j${other}/1`)}>Continue to Journey {other} <span aria-hidden="true">→</span></button>}
          </div>
          {!both && <button className="text-button" onClick={() => go('#/')}>Back to start</button>}
        </div>
      </main>
    );
  }

  const step: Step = journeySteps(route.journey)[route.number - 1];
  const last = route.number === journeySteps(route.journey).length;
  const hotspot = step.hotspot;
  return (
    <main className="walkthrough">
      <header className="topbar">
        <div className="bar-left"><button className="nav-button back" onClick={back}><span aria-hidden="true">←</span> Back</button><span className="step-count">Step {route.number} of {journeySteps(route.journey).length}</span></div>
        <div className="persona"><span className="avatar">R</span><div className="persona-copy"><strong>{step.title}</strong><p>{step.explanation}</p></div></div>
        <div className="bar-right"><span className="journey-label">JOURNEY {route.journey}</span><button className="nav-button next" onClick={next}>{last ? 'Finish' : 'Next'} <span aria-hidden="true">→</span></button></div>
      </header>
      <section className={`stage transition ${fading ? 'is-fading' : ''}`} ref={stageRef} aria-label={`Journey ${route.journey}, step ${route.number}`}>
        <div className="screen" style={{ width: `${1440 * scale}px`, height: `${900 * scale}px` }} onClick={miss}>
          <img src={imageUrl(step.image)} alt={`Scout CRM screen ${step.image.slice(0, 2)}`} draggable={false} />
          {hotspot && step.callout && step.tipSide && <>
            <button className="hotspot" aria-label={step.callout} style={{ left: `${hotspot.x / 1440 * 100}%`, top: `${hotspot.y / 900 * 100}%`, width: `${hotspot.w / 1440 * 100}%`, height: `${hotspot.h / 900 * 100}%` }} onClick={event => { event.stopPropagation(); next(); }} />
            <div key={step.image} className={`callout ${step.tipSide} ${shake ? 'shake' : ''}`} style={{ '--x': `${(hotspot.x + hotspot.w / 2) / 1440 * 100}%`, '--y': `${(hotspot.y + hotspot.h / 2) / 900 * 100}%`, '--left': `${hotspot.x / 1440 * 100}%`, '--right': `${(hotspot.x + hotspot.w) / 1440 * 100}%`, '--top': `${hotspot.y / 900 * 100}%`, '--bottom': `${(hotspot.y + hotspot.h) / 900 * 100}%` } as CSSProperties} role="status">{step.callout}</div>
          </>}
        </div>
      </section>
    </main>
  );
}
