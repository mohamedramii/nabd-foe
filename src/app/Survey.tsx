"use client";
import { useEffect, useRef, useState } from "react";
import { agree, steps, COMMENT_MAX, CYCLE, type Key } from "@/content/nabd";

const ar = (n: number) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d]);
const DONE_KEY = `nabd-${CYCLE}`;

// خط النبض: نبضة لكل سؤال، ويمتلئ بالذهب من اليمين مع التقدّم.
const W = 1000;
const seg = W / steps.length;
const pulse = steps.reduce((d, _, i) => {
  const x = W - i * seg;
  const p = (f: number, y: number) => `L${(x - seg * f).toFixed(1)} ${y}`;
  return `${d} ${p(0.36, 30)} ${p(0.43, 22)} ${p(0.5, 30)} ${p(0.55, 36)} ${p(0.62, 5)} ${p(0.69, 52)} ${p(0.75, 30)} ${p(1, 30)}`;
}, `M${W} 30`);

function Pulse({ value }: { value: number }) {
  return (
    <div className="nb-pulses" aria-hidden="true">
      <svg className="nb-pulse" viewBox={`0 0 ${W} 58`} preserveAspectRatio="none"><path d={pulse} className="nb-pulse-base" /></svg>
      <svg className="nb-pulse nb-pulse-lit" viewBox={`0 0 ${W} 58`} preserveAspectRatio="none" style={{ clipPath: `inset(-12px 0 -12px ${(1 - value) * 100}%)` }}><path d={pulse} className="nb-pulse-fill" /></svg>
    </div>
  );
}

export default function Survey() {
  const [i, setI] = useState(-1); // -1 البداية، ثم الأسئلة، ثم steps.length الشكر
  const [a, setA] = useState<Partial<Record<Key, number | string>>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [already, setAlready] = useState(false);
  const head = useRef<HTMLHeadingElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    try { setAlready(localStorage.getItem(DONE_KEY) === "1"); } catch {}
    return () => clearTimeout(timer.current);
  }, []);
  useEffect(() => {
    if (i >= 0) { head.current?.focus({ preventScroll: true }); window.scrollTo(0, 0); }
  }, [i]);

  const go = (n: number) => { clearTimeout(timer.current); setError(""); setI(n); };
  const choose = (key: Key, v: number | string) => {
    setA((p) => ({ ...p, [key]: v }));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setI((n) => Math.min(n + 1, steps.length - 1)), 320);
  };

  async function send() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/nabd", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(a) });
      const out = await res.json();
      if (!out.ok) throw new Error(out.error);
      try { localStorage.setItem(DONE_KEY, "1"); } catch {}
      setI(steps.length);
    } catch (e) {
      setError(e instanceof Error && /[\u0600-\u06FF]/.test(e.message) ? e.message : "تعذّر الاتصال. تأكد من الشبكة ثم حاول مرة أخرى.");
    } finally {
      setBusy(false);
    }
  }

  const s = steps[i];
  const finished = i === steps.length;

  return (
    <div className={`nb ${i === -1 || finished ? "is-cover" : "is-q"}`}>
      <img src="/img/nabd-bg.webp" srcSet="/img/nabd-bg-sm.webp 1280w, /img/nabd-bg.webp 2560w" sizes="100vw" alt="" className="nb-bg" fetchPriority="high" />
      <header className="nb-head">
        <img src="/brand/logo-gold.webp" alt="جهاز مستقبل مصر" width={140} height={39} />
        <span className="nb-dept">
          <img src="/brand/morale-mark.svg" alt="" width={40} height={40} />
          <span>إدارة الشئون المعنوية</span>
        </span>
      </header>

      <main className="nb-main">
        {i === -1 && (
          <section className="nb-cover">
            <h1 className="nb-title"><span>مبادرة</span> نبض الجهاز</h1>
            <p className="nb-sub">استبيان خاص لموظفي جهاز مستقبل مصر</p>
            <div className="nb-private">
              <strong>بدون بيانات شخصية</strong>
              <span>لا نطلب اسمك، ولا رقمك الوظيفي، ولا رقم هاتفك. ولا يُحفظ مع إجابتك وقتها ولا نوع جهازك.</span>
            </div>
            <Pulse value={1} />
            {already ? (
              <p className="nb-note" role="status">سُجّلت مشاركة من هذا الجهاز في هذه الدورة. شكرًا لك.</p>
            ) : (
              <>
                <button type="button" className="nb-btn" onClick={() => go(0)}>ابدأ الاستبيان</button>
                <p className="nb-note">{ar(steps.length)} أسئلة قصيرة. لا تُعرض نتيجة لمجموعة أقل من {ar(10)}.</p>
              </>
            )}
          </section>
        )}

        {s && (
          <section className="nb-step" key={s.key}>
            <p className="nb-count">السؤال {ar(i + 1)} من {ar(steps.length)}{s.optional && <span> · اختياري</span>}<b>بدون بيانات شخصية</b></p>
            <h1 className="nb-q" ref={head} tabIndex={-1}>{s.q}</h1>
            {s.hint && <p className="nb-hint" id="nb-hint">{s.hint}</p>}

            {s.kind === "agree" && (
              <div className="nb-opts" role="group" aria-label="درجة الموافقة">
                {agree.map((o) => (
                  <button key={o.v} type="button" className="nb-opt" aria-pressed={a[s.key] === o.v} onClick={() => choose(s.key, o.v)}>{o.t}</button>
                ))}
              </div>
            )}
            {s.kind === "pick" && (
              <div className={`nb-opts ${s.options!.length > 3 ? "is-two" : ""}`} role="group" aria-label={s.q}>
                {s.options!.map((o) => (
                  <button key={o} type="button" className="nb-opt" aria-pressed={a[s.key] === o} onClick={() => choose(s.key, o)}>{o}</button>
                ))}
              </div>
            )}
            {s.kind === "scale" && (
              <div className="nb-scale-wrap">
                <div className="nb-scale" role="group" aria-label="من صفر إلى عشرة">
                  {Array.from({ length: 11 }, (_, n) => (
                    <button key={n} type="button" className="nb-num" aria-pressed={a[s.key] === n} onClick={() => choose(s.key, n)}>{ar(n)}</button>
                  ))}
                </div>
                <p className="nb-ends"><span>{ar(0)}: لا أنصح أبدًا</span><span>{ar(10)}: أنصح بالتأكيد</span></p>
              </div>
            )}
            {s.kind === "text" && (
              <textarea className="nb-text" rows={5} maxLength={COMMENT_MAX} aria-label={s.q} aria-describedby="nb-hint" value={(a.comment as string) ?? ""} onChange={(e) => setA((p) => ({ ...p, comment: e.target.value }))} />
            )}

            {error && <p className="nb-error" role="alert">{error}</p>}
            <div className="nb-nav">
              {i === steps.length - 1 ? (
                <button type="button" className="nb-btn" onClick={send} disabled={busy}>{busy ? "جارٍ الإرسال…" : "أرسل إجاباتي"}</button>
              ) : (a[s.key] !== undefined || s.optional) && (
                <button type="button" className="nb-btn is-line" onClick={() => go(i + 1)}>{a[s.key] === undefined ? "تخطَّ" : "التالي"}</button>
              )}
              <button type="button" className="nb-back" onClick={() => go(i - 1)} disabled={busy}>السابق</button>
            </div>
          </section>
        )}

        {finished && (
          <section className="nb-cover">
            <h1 className="nb-title" ref={head} tabIndex={-1}>وصلت إجابتك</h1>
            <p className="nb-sub">شكرًا لك. تُعرض النتائج مجمّعة فقط، بلا أسماء.</p>
            <Pulse value={1} />
          </section>
        )}
      </main>

      {s && <div className="nb-progress" role="progressbar" aria-label="التقدّم" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={i}><Pulse value={i / steps.length} /></div>}
    </div>
  );
}
