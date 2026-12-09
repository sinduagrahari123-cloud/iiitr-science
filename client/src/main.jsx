import React, { useState, useEffect, lazy, Suspense, Component } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, NavLink, Link, useLocation } from 'react-router-dom';
import {
  Sun,
  Moon,
  Menu,
  ArrowUpRight,
  Pause,
  Play,
  Orbit,
  BookOpen,
  Users,
  FlaskConical,
} from 'lucide-react';
import { MotionConfig, motion } from 'motion/react';
import { api } from './services/api.js';
import Admin from './pages/Admin.jsx';
import Lab from './pages/Lab.jsx';
import './index.css';
const Geometry = lazy(() => import('./components/Geometry.jsx'));
const sections = {
  about: 'About',
  curriculum: 'Academics',
  faculty: 'Faculty',
  research: 'Research',
  events: 'Events',
  students: 'Student corner',
  gallery: 'Gallery',
  downloads: 'Downloads',
  notices: 'Notices',
};
class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="grid h-60 min-w-0 place-items-center text-8xl text-blue-700 md:h-80 dark:text-blue-300">
        ∑
      </div>
    ) : (
      this.props.children
    );
  }
}
function Content({ category }) {
  const [data, setData] = useState(null),
    [error, setError] = useState(false),
    [search, setSearch] = useState('');
  useEffect(() => {
    let live = true;
    setData(null);
    setError(false);
    api('/content?category=' + category)
      .then((x) => live && setData(x))
      .catch(() => live && setError(true));
    return () => {
      live = false;
    };
  }, [category]);
  return (
    <>
      <input
        className="w-full max-w-md rounded-lg border border-slate-300 bg-slate-50 px-3 py-3 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        aria-label="Search content"
        placeholder="Search this section"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {error ? (
        <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 text-center leading-relaxed wrap-anywhere text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
          Content is temporarily unavailable. Please check back later.
        </div>
      ) : !data ? (
        <div
          className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 text-center leading-relaxed wrap-anywhere text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400"
          role="status"
        >
          Loading updates…
        </div>
      ) : !data.length ? (
        <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 text-center leading-relaxed wrap-anywhere text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
          <Orbit size={32} />
          <h3 className="my-3 text-lg font-semibold">More to come</h3>
          <p className="leading-relaxed text-slate-600 dark:text-slate-400">
            Verified department updates will be published here.
          </p>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-5">
          {data
            .filter((x) => (x.title + ' ' + x.body).toLowerCase().includes(search.toLowerCase()))
            .map((x) => (
              <article
                className="rounded-2xl border border-slate-200 bg-white p-6 wrap-anywhere dark:border-slate-700 dark:bg-slate-900"
                key={x._id}
              >
                {x.mediaType === 'image' && (
                  <a href={x.mediaUrl} target="_blank" rel="noreferrer">
                    <img
                      className="mb-3 h-48 w-full rounded-lg object-cover"
                      loading="lazy"
                      src={x.mediaUrl}
                      alt={x.title}
                    />
                  </a>
                )}
                <small className="block text-xs text-slate-500 dark:text-slate-400">
                  {new Date(x.createdAt).toLocaleDateString('en-IN')}
                  {x.semester ? ' · Semester ' + x.semester : ''}
                </small>
                <h3 className="my-3 text-lg font-semibold">{x.title}</h3>
                <p className="whitespace-pre-wrap">{x.body}</p>
                {x.mediaType === 'raw' && (
                  <a href={x.mediaUrl} target="_blank" rel="noreferrer">
                    Open PDF
                    <ArrowUpRight size={15} />
                  </a>
                )}
              </article>
            ))}
        </div>
      )}
    </>
  );
}
function Home({ animate }) {
  return (
    <>
      <section className="mt-8 grid items-center gap-6 rounded-3xl border border-blue-100 bg-blue-50 px-5 py-8 md:grid-cols-[1.25fr_1fr] md:px-8 md:py-14 dark:border-slate-700 dark:bg-slate-900">
        <div>
          <span className="text-xs font-bold tracking-widest text-blue-700 dark:text-blue-300">
            IIIT RANCHI / DEPARTMENT OF SCIENCE
          </span>
          <h1 className="my-5 text-4xl leading-tight font-bold tracking-tight md:text-6xl">
            Where mathematics
            <br />
            meets
            <em className="text-blue-700 not-italic dark:text-blue-300">computing.</em>
          </h1>
          <p className="leading-relaxed text-slate-600 dark:text-slate-400">
            Explore the intersection of mathematical thinking, computational ideas and scientific
            discovery.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-50"
              to="/curriculum"
            >
              Explore academics
              <ArrowUpRight size={18} />
            </Link>
            <Link
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 font-medium transition-colors hover:bg-slate-100 disabled:cursor-wait disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
              to="/math-lab"
            >
              Enter Math Lab
            </Link>
          </div>
        </div>
        <Boundary>
          <Suspense
            fallback={
              <div className="grid h-60 min-w-0 place-items-center text-8xl text-blue-700 md:h-80 dark:text-blue-300">
                ∑
              </div>
            }
          >
            <Geometry animate={animate} />
          </Suspense>
        </Boundary>
      </section>
      <section className="py-8 md:py-10">
        <span className="text-xs font-bold tracking-widest text-blue-700 dark:text-blue-300">
          DISCOVER THE DEPARTMENT
        </span>
        <div className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-5">
          {[
            [
              BookOpen,
              'Academics',
              'curriculum',
              'Explore the Mathematics and Computing programme.',
            ],
            [Users, 'People', 'faculty', 'Meet the department community.'],
            [FlaskConical, 'Research', 'research', 'Explore scientific and computational inquiry.'],
          ].map(([Icon, title, path, body]) => (
            <Link
              className="rounded-2xl border border-slate-200 bg-white p-6 wrap-anywhere transition-colors hover:border-blue-500 dark:border-slate-700 dark:bg-slate-900"
              key={path}
              to={'/' + path}
            >
              <Icon />
              <h3 className="my-3 text-lg font-semibold">{title}</h3>
              <p className="leading-relaxed text-slate-600 dark:text-slate-400">{body}</p>
              <ArrowUpRight size={18} />
            </Link>
          ))}
        </div>
      </section>
      <section className="py-8 md:py-10">
        <h2 className="mb-3 text-2xl font-bold tracking-tight">Latest notices</h2>
        <Content category="notices" />
      </section>
    </>
  );
}
function App() {
  const [theme, setTheme] = useState(
    () =>
      localStorage.getItem('theme') ||
      (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
  );
  const [animate, setAnimate] = useState(
    () =>
      !matchMedia('(prefers-reduced-motion: reduce)').matches &&
      localStorage.getItem('animation') !== 'off',
  );
  const [menu, setMenu] = useState(false);
  const location = useLocation();
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);
  useEffect(() => {
    localStorage.setItem('animation', animate ? 'on' : 'off');
  }, [animate]);
  useEffect(() => {
    setMenu(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);
  return (
    <MotionConfig reducedMotion={animate ? 'user' : 'always'}>
      <a
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3 focus:text-slate-900"
        href="#main"
      >
        Skip to content
      </a>
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-[max(5vw,calc((100vw-1200px)/2))] py-5 dark:border-slate-800 dark:bg-slate-900">
        <Link className="flex items-center gap-3 text-sm font-bold md:text-base" to="/">
          <span className="grid size-10 place-items-center rounded-xl bg-blue-700 text-2xl text-white md:size-12">
            ∑
          </span>
          <span>
            Department of Science
            <small className="block text-xs text-slate-500 dark:text-slate-400">IIIT Ranchi</small>
          </span>
        </Link>
        <div className="flex gap-2">
          <button
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 font-medium transition-colors hover:bg-slate-100 disabled:cursor-wait disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
            aria-label="Toggle theme"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            {theme === 'dark' ? <Sun /> : <Moon />}
          </button>
          <button
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 font-medium transition-colors hover:bg-slate-100 disabled:cursor-wait disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
            aria-label={animate ? 'Pause animation' : 'Enable animation'}
            onClick={() => setAnimate(!animate)}
          >
            {animate ? <Pause /> : <Play />}
          </button>
          <button
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 font-medium transition-colors hover:bg-slate-100 disabled:cursor-wait disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
            aria-label="Toggle navigation"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            <Menu />
          </button>
        </div>
      </header>
      <nav
        className={`${menu ? 'flex' : 'hidden'} flex-wrap gap-5 border-b border-slate-200 bg-white px-[max(5vw,calc((100vw-1200px)/2))] py-4 text-sm text-slate-600 md:flex dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 [&_a.active]:font-bold [&_a.active]:text-blue-700 dark:[&_a.active]:text-blue-300`}
      >
        <NavLink to="/" end>
          Home
        </NavLink>
        {Object.entries(sections).map(([k, v]) => (
          <NavLink key={k} to={'/' + k}>
            {v}
          </NavLink>
        ))}
        <NavLink to="/math-lab">Math Lab</NavLink>
        <NavLink to="/contact">Contact</NavLink>
      </nav>
      <motion.main
        className="mx-auto min-h-[70vh] w-[90%] max-w-[1200px]"
        id="main"
        key={location.pathname}
        initial={animate ? { opacity: 0, y: 8 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: animate ? 0.25 : 0 }}
      >
        <Routes>
          <Route path="/" element={<Home animate={animate} />} />
          {Object.entries(sections).map(([k, v]) => (
            <Route
              key={k}
              path={'/' + k}
              element={
                <section className="py-8 md:py-10">
                  <span className="text-xs font-bold tracking-widest text-blue-700 dark:text-blue-300">
                    DEPARTMENT OF SCIENCE
                  </span>
                  <h1 className="my-5 text-4xl leading-tight font-bold tracking-tight md:text-6xl">
                    {v}
                  </h1>
                  {k === 'curriculum' && (
                    <p className="leading-relaxed text-slate-600 dark:text-slate-400">
                      Mathematics and Computing
                    </p>
                  )}
                  <Content category={k} />
                </section>
              }
            />
          ))}
          <Route path="/math-lab" element={<Lab animate={animate} />} />
          <Route path="/admin" element={<Admin />} />
          <Route
            path="/contact"
            element={
              <section className="py-8 md:py-10">
                <h1 className="my-5 text-4xl leading-tight font-bold tracking-tight md:text-6xl">
                  Contact
                </h1>
                <p className="leading-relaxed text-slate-600 dark:text-slate-400">
                  Indian Institute of Information Technology Ranchi
                </p>
                <p className="leading-relaxed text-slate-600 dark:text-slate-400">
                  Department contact details will be published after verification.
                </p>
                <a href="https://iiitranchi.ac.in/">
                  Institute website
                  <ArrowUpRight size={16} />
                </a>
              </section>
            }
          />
          <Route
            path="*"
            element={
              <section className="py-8 md:py-10">
                <h1 className="my-5 text-4xl leading-tight font-bold tracking-tight md:text-6xl">
                  Page not found
                </h1>
                <Link to="/">Return home</Link>
              </section>
            }
          />
        </Routes>
      </motion.main>
      <footer className="flex flex-wrap justify-between gap-5 border-t border-slate-200 px-[max(5vw,calc((100vw-1200px)/2))] py-8 dark:border-slate-800">
        <div>
          <strong>Department of Science</strong>
          <p className="leading-relaxed text-slate-600 dark:text-slate-400">
            Indian Institute of Information Technology Ranchi
          </p>
        </div>
        <Link to="/admin">Staff administration</Link>
      </footer>
    </MotionConfig>
  );
}
createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
