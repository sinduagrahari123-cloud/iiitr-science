import { useState, lazy, Suspense } from 'react';
const Geometry = lazy(() => import('../components/Geometry.jsx'));
export default function Lab({ animate }) {
  const [a, A] = useState(1),
    [b, B] = useState(1),
    [kind, K] = useState('knot'),
    [arr, S] = useState([7, 2, 9, 4, 1, 6]),
    [step, T] = useState(0);
  function sort() {
    const next = [...arr];
    for (let i = 0; i < next.length - 1; i++)
      if (next[i] > next[i + 1]) {
        [next[i], next[i + 1]] = [next[i + 1], next[i]];
        S(next);
        T(step + 1);
        return;
      }
  }
  return (
    <section className="py-8 md:py-10">
      <span className="text-xs font-bold tracking-widest text-blue-700 dark:text-blue-300">
        INTERACTIVE EXPLORATIONS
      </span>
      <h1 className="my-5 text-4xl leading-tight font-bold tracking-tight md:text-6xl">Math Lab</h1>
      <div className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-5">
        <article className="rounded-2xl border border-slate-200 bg-white p-6 wrap-anywhere dark:border-slate-700 dark:bg-slate-900">
          <h2 className="mb-3 text-2xl font-bold tracking-tight">Function explorer</h2>
          <p className="leading-relaxed text-slate-600 dark:text-slate-400">
            f(x) ={a} sin(
            {b}x)
          </p>
          <svg viewBox="0 0 320 180" role="img" aria-label="Sine function graph">
            <path d="M0 90H320 M160 0V180" stroke="currentColor" opacity=".3" />
            <path
              d={Array.from(
                { length: 321 },
                (_, i) => `${i ? 'L' : 'M'}${i},${90 - 25 * a * Math.sin((b * (i - 160)) / 25)}`,
              ).join(' ')}
              fill="none"
              stroke="#648cf5"
              strokeWidth="2"
            />
          </svg>
          <label className="my-3 grid gap-2 text-sm font-medium">
            Amplitude
            {a}
            <input
              className="w-full accent-blue-700"
              type="range"
              min="0.2"
              max="3"
              step="0.1"
              value={a}
              onChange={(e) => A(+e.target.value)}
            />
          </label>
          <label className="my-3 grid gap-2 text-sm font-medium">
            Frequency
            {b}
            <input
              className="w-full accent-blue-700"
              type="range"
              min="0.2"
              max="4"
              step="0.1"
              value={b}
              onChange={(e) => B(+e.target.value)}
            />
          </label>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-6 wrap-anywhere dark:border-slate-700 dark:bg-slate-900">
          <h2 className="mb-3 text-2xl font-bold tracking-tight">Geometry explorer</h2>
          <select
            className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-3 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            value={kind}
            onChange={(e) => K(e.target.value)}
            aria-label="Geometry"
          >
            <option value="knot">Torus knot</option>
            <option value="torus">Torus</option>
            <option value="sphere">Icosahedral sphere</option>
          </select>
          <Suspense
            fallback={
              <p className="leading-relaxed text-slate-600 dark:text-slate-400">
                Loading geometry…
              </p>
            }
          >
            <Geometry kind={kind} animate={animate} />
          </Suspense>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-6 wrap-anywhere dark:border-slate-700 dark:bg-slate-900">
          <h2 className="mb-3 text-2xl font-bold tracking-tight">Adjacent-swap sorting</h2>
          <p className="leading-relaxed text-slate-600 dark:text-slate-400">
            Swaps:
            {step}
          </p>
          <div className="my-4 flex h-40 items-end gap-2">
            {arr.map((x, i) => (
              <div
                key={i}
                className="flex-1 rounded-t-md bg-blue-700 text-center text-white"
                style={{ height: x * 15 }}
              >
                {x}
              </div>
            ))}
          </div>
          <button
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-50"
            onClick={sort}
          >
            Next swap
          </button>
          <button
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 font-medium transition-colors hover:bg-slate-100 disabled:cursor-wait disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
            onClick={() => {
              S([7, 2, 9, 4, 1, 6]);
              T(0);
            }}
          >
            Reset
          </button>
        </article>
      </div>
    </section>
  );
}
