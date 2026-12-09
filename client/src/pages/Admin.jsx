import { useState, useEffect } from 'react';
import { api } from '../services/api.js';
const categories = [
  'notices',
  'curriculum',
  'faculty',
  'research',
  'events',
  'gallery',
  'downloads',
  'students',
  'about',
];
const blank = {
  category: 'notices',
  title: '',
  body: '',
  published: false,
};
export default function Admin() {
  const [session, U] = useState(false),
    [items, I] = useState([]),
    [form, F] = useState(blank),
    [id, D] = useState(null),
    [email, E] = useState(''),
    [password, P] = useState(''),
    [file, Q] = useState(null),
    [message, M] = useState(''),
    [busy, B] = useState(false);
  async function refresh() {
    I(await api('/admin/content'));
  }
  useEffect(() => {
    api('/admin/session')
      .then(() => {
        U(true);
        return refresh();
      })
      .catch(() => {});
  }, []);
  async function run(fn) {
    B(true);
    M('');
    try {
      await fn();
    } catch (e) {
      M(e.message);
    } finally {
      B(false);
    }
  }
  function reset() {
    F(blank);
    D(null);
    Q(null);
  }
  return (
    <section className="py-8 md:py-10">
      <h1 className="my-5 text-4xl leading-tight font-bold tracking-tight md:text-6xl">
        Staff administration
      </h1>
      {message && (
        <p
          role="status"
          className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 text-center leading-relaxed wrap-anywhere text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400"
        >
          {message}
        </p>
      )}
      {!session ? (
        <form
          className="my-5 max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 wrap-anywhere dark:border-slate-700 dark:bg-slate-900"
          onSubmit={(e) => {
            e.preventDefault();
            run(async () => {
              await api('/login', { method: 'POST', body: JSON.stringify({ email, password }) });
              P('');
              U(true);
              await refresh();
            });
          }}
        >
          <label className="my-3 grid gap-2 text-sm font-medium">
            Email
            <input
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-3 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              type="email"
              required
              value={email}
              onChange={(e) => E(e.target.value)}
            />
          </label>
          <label className="my-3 grid gap-2 text-sm font-medium">
            Password
            <input
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-3 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              type="password"
              required
              value={password}
              onChange={(e) => P(e.target.value)}
            />
          </label>
          <button
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-50"
            disabled={busy}
          >
            Sign in
          </button>
        </form>
      ) : (
        <>
          <button
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 font-medium transition-colors hover:bg-slate-100 disabled:cursor-wait disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
            onClick={() =>
              run(async () => {
                await api('/logout', { method: 'POST' });
                U(false);
                I([]);
                reset();
              })
            }
          >
            Sign out
          </button>
          <form
            className="my-5 max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 wrap-anywhere dark:border-slate-700 dark:bg-slate-900"
            onSubmit={(e) => {
              e.preventDefault();
              run(async () => {
                const saved = await api('/admin/content' + (id ? '/' + id : ''), {
                  method: id ? 'PUT' : 'POST',
                  body: JSON.stringify(form),
                });
                D(saved._id);
                if (file) {
                  const data = new FormData();
                  data.append('file', file);
                  await api('/admin/content/' + saved._id + '/media', {
                    method: 'POST',
                    body: data,
                  });
                }
                reset();
                await refresh();
                M('Saved successfully');
              });
            }}
          >
            <h2 className="mb-3 text-2xl font-bold tracking-tight">
              {id ? 'Edit content' : 'New content'}
            </h2>
            <label className="my-3 grid gap-2 text-sm font-medium">
              Category
              <select
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-3 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                value={form.category}
                onChange={(e) => F({ ...form, category: e.target.value })}
              >
                {categories.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label className="my-3 grid gap-2 text-sm font-medium">
              Title
              <input
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-3 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                required
                maxLength={200}
                value={form.title}
                onChange={(e) => F({ ...form, title: e.target.value })}
              />
            </label>
            <label className="my-3 grid gap-2 text-sm font-medium">
              Details
              <textarea
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-3 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                rows={6}
                value={form.body}
                onChange={(e) => F({ ...form, body: e.target.value })}
              />
            </label>
            {form.category === 'curriculum' && (
              <label className="my-3 grid gap-2 text-sm font-medium">
                Semester
                <select
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-3 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  value={form.semester || ''}
                  onChange={(e) =>
                    F({ ...form, semester: e.target.value ? +e.target.value : undefined })
                  }
                >
                  <option value="">Unspecified</option>
                  {Array.from({ length: 8 }, (_, i) => (
                    <option key={i}>{i + 1}</option>
                  ))}
                </select>
              </label>
            )}
            <label className="my-3 grid gap-2 text-sm font-medium">
              PDF or image
              <input
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-3 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                key={id || 'new'}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => Q(e.target.files[0])}
              />
            </label>
            <label className="flex items-center gap-2">
              <input
                className="size-4 accent-blue-700"
                type="checkbox"
                checked={form.published}
                onChange={(e) => F({ ...form, published: e.target.checked })}
              />{' '}
              Published
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <button
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-50"
                disabled={busy}
              >
                Save
              </button>
              <button
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 font-medium transition-colors hover:bg-slate-100 disabled:cursor-wait disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                type="button"
                onClick={reset}
              >
                Cancel
              </button>
            </div>
          </form>
          <h2 className="mb-3 text-2xl font-bold tracking-tight">Manage content</h2>
          <div className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-5">
            {items.map((x) => (
              <article
                className="rounded-2xl border border-slate-200 bg-white p-6 wrap-anywhere dark:border-slate-700 dark:bg-slate-900"
                key={x._id}
              >
                <small className="block text-xs text-slate-500 dark:text-slate-400">
                  {x.category} ·{x.published ? 'Published' : 'Draft'}
                </small>
                <h3 className="my-3 text-lg font-semibold">{x.title}</h3>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 font-medium transition-colors hover:bg-slate-100 disabled:cursor-wait disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                    disabled={busy}
                    onClick={() => {
                      D(x._id);
                      F({
                        category: x.category,
                        title: x.title,
                        body: x.body,
                        published: x.published,
                        semester: x.semester,
                      });
                      Q(null);
                      window.scrollTo(0, 0);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 font-medium transition-colors hover:bg-slate-100 disabled:cursor-wait disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                    disabled={busy}
                    onClick={() => {
                      if (confirm('Delete this item permanently?'))
                        run(async () => {
                          await api('/admin/content/' + x._id, { method: 'DELETE' });
                          await refresh();
                        });
                    }}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
