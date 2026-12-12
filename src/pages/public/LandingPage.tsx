import React, { Suspense, lazy, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Compass, Layers, Star, Users } from 'lucide-react';
import { useApp } from '../../context/useApp';
import { CourseCard } from '../../components/common/CourseCard';
import { CourseGridSkeleton } from '../../components/common/Skeletons';
import { EmptyState } from '../../components/common/EmptyState';
import { formatPrice } from '../../utils/format';
import SpotlightCard from '../../components/reactbits/SpotlightCard';
import Counter from '../../components/reactbits/Counter';
import LogoLoop, { type LogoItem } from '../../components/reactbits/LogoLoop';

const BRAND = '#2648d8';
// WebGL background below the fold: loaded on demand so it stays out of the main bundle.
const DotGrid = lazy(() => import('../../components/reactbits/DotGrid'));

const SectionHeader: React.FC<{ eyebrow: string; title: string; action?: React.ReactNode }> = ({ eyebrow, title, action }) => (
  <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
    <div>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">{title}</h2>
    </div>
    {action}
  </div>
);

export const LandingPage: React.FC = () => {
  const { courses, instructors, categories, catalogStatus, user, refreshCatalog } = useApp();
  const loading = catalogStatus === 'loading';

  // Best rated first, newest as tie-breaker.
  const featured = useMemo(
    () =>
      [...courses]
        .sort((a, b) => b.rate - a.rate || (b.createdAt ?? '').localeCompare(a.createdAt ?? ''))
        .slice(0, 4),
    [courses],
  );
  const heroCourse = featured[0];

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    courses.forEach((c) => counts.set(c.categoryId ?? '', (counts.get(c.categoryId ?? '') ?? 0) + 1));
    return counts;
  }, [courses]);

  const instructorCourseCounts = useMemo(() => {
    const counts = new Map<string, number>();
    courses.forEach((c) => counts.set(c.instructorId, (counts.get(c.instructorId) ?? 0) + 1));
    return counts;
  }, [courses]);

  const tickerItems = useMemo<LogoItem[]>(
    () =>
      [...courses]
        .sort((a, b) => b.rate - a.rate)
        .slice(0, 14)
        .map((c) => ({ node: c.title, href: `/courses/${c.id}`, title: c.title })),
    [courses],
  );

  const topInstructors = useMemo(
    () => [...instructors].sort((a, b) => (instructorCourseCounts.get(b.id) ?? 0) - (instructorCourseCounts.get(a.id) ?? 0)).slice(0, 4),
    [instructors, instructorCourseCounts],
  );

  const stats = [
    { icon: BookOpen, value: courses.length, label: 'courses' },
    { icon: Users, value: instructors.length, label: 'instructors' },
    { icon: Layers, value: categories.length, label: 'categories' },
  ];

  return (
    <div>
      {/* ── Hero ───────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-ink-200/70">
        <div
          className="pointer-events-none absolute inset-0 -z-10 opacity-60 [background-image:radial-gradient(theme(colors.ink.200)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
          aria-hidden="true"
        />
        <div className="page grid items-center gap-12 py-16 lg:grid-cols-[1.1fr_1fr] lg:py-24">
          <div className="animate-fade-up">
            <p className="eyebrow">Learn from industry experts</p>
            <h1 className="mt-4 text-[40px] font-extrabold leading-[1.05] sm:text-5xl lg:text-[64px]">
              Skills that move your career&nbsp;forward.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-500">
              Practical courses in development and design, taught by people who do the work every day.
              Learn at your own pace and keep lifetime access.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/courses" className="btn btn-primary btn-lg">
                Explore courses <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              {!user && (
                <Link to="/signup" className="btn btn-secondary btn-lg">Create free account</Link>
              )}
            </div>

            <ul className="mt-12 flex flex-wrap gap-x-10 gap-y-4" aria-label="Platform stats">
              {stats.map(({ icon: Icon, value, label }) => (
                <li key={label} className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-ink-100 text-ink-700" aria-hidden="true">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-display text-xl font-extrabold leading-none text-ink-950">
                      {loading ? '—' : <Counter value={value} fontSize="inherit" duration={0.9} bounce={0.1} />}
                    </p>
                    <p className="mt-1 text-[13px] text-ink-600">{label}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Featured course "stack" built from real data */}
          <div className="relative mx-auto w-full max-w-md animate-fade-up [animation-delay:80ms] lg:max-w-none">
            <div className="absolute -right-3 -top-3 hidden h-full w-full rotate-2 rounded-[28px] bg-brand-100 sm:block" aria-hidden="true" />
            <div className="relative overflow-hidden rounded-[28px] border border-ink-200 bg-white shadow-lift">
              {heroCourse ? (
                <Link to={`/courses/${heroCourse.id}`} className="block">
                  <div className="aspect-[16/10] overflow-hidden bg-ink-100">
                    <img src={heroCourse.image} alt="" className="h-full w-full object-cover" />
                  </div>
                  <div className="p-6">
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[12px] font-semibold text-brand-700">Top rated</span>
                      {heroCourse.rate > 0 && (
                        <span className="inline-flex items-center gap-1 text-sm font-semibold">
                          <Star className="h-4 w-4 fill-star-400 text-star-400" aria-hidden="true" />
                          {heroCourse.rate.toFixed(1)}
                        </span>
                      )}
                    </div>
                    <p className="mt-3 line-clamp-2 font-display text-xl font-bold text-ink-950">{heroCourse.title}</p>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-sm text-ink-500">{heroCourse.category}</span>
                      <span className="font-display text-lg font-extrabold">{formatPrice(heroCourse.cost)}</span>
                    </div>
                  </div>
                </Link>
              ) : (
                <div className="aspect-[4/3.6] skeleton rounded-none" aria-hidden="true" />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Popular courses ticker (real titles, each links to its course) ── */}
      {tickerItems.length > 0 && (
        <div className="border-b border-ink-200/70 bg-white py-5">
          <LogoLoop
            logos={tickerItems}
            speed={40}
            gap={12}
            logoHeight={40}
            pauseOnHover
            fadeOut
            fadeOutColor="#ffffff"
            ariaLabel="Popular courses"
            renderItem={(item, key) =>
              'node' in item ? (
                <Link
                  key={key}
                  to={item.href ?? '/courses'}
                  // The loop renders duplicate copies; keep them out of the tab order
                  // (every course here is also linked from the sections below).
                  tabIndex={-1}
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-ink-200 bg-white px-4 py-2 text-sm font-medium text-ink-700 transition-colors duration-150 hover:border-brand-300 hover:text-brand-700"
                >
                  {item.node}
                </Link>
              ) : null
            }
          />
        </div>
      )}

      {catalogStatus === 'error' && (
        <div className="page">
          <EmptyState
            icon={<Compass className="h-6 w-6" />}
            title="We couldn't load the catalog"
            description="The server didn't respond. Check your connection and try again."
            action={<button type="button" className="btn btn-primary" onClick={() => refreshCatalog().catch(() => undefined)}>Try again</button>}
          />
        </div>
      )}

      {/* ── Categories ─────────────────────────────────────── */}
      {(loading || categories.length > 0) && (
        <section className="page pt-20">
          <SectionHeader eyebrow="Browse" title="Top categories" />
          <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-[repeat(auto-fit,minmax(170px,1fr))]">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-[120px] rounded-2xl" />)
              : categories.slice(0, 6).map((cat) => {
                  const count = categoryCounts.get(cat.id) ?? 0;
                  return (
                    <SpotlightCard
                      key={cat.id}
                      theme="light"
                      spotlightColor={BRAND}
                      intensity={0.9}
                      borderGlow={1}
                      spotlightSize={200}
                      className="group rounded-2xl p-4 hover-lift"
                    >
                    <Link
                      to={`/courses?category=${encodeURIComponent(cat.name)}`}
                      className="flex flex-col gap-4 outline-none after:absolute after:inset-0 after:z-[2] after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-brand-500"
                    >
                      <span className="grid h-11 w-11 place-items-center overflow-hidden rounded-xl bg-ink-100 text-ink-600">
                        {cat.imagePath ? (
                          <img src={cat.imagePath} alt="" loading="lazy" className="h-full w-full object-cover" />
                        ) : (
                          <Compass className="h-5 w-5" aria-hidden="true" />
                        )}
                      </span>
                      <span>
                        <span className="block font-semibold text-ink-950">{cat.name}</span>
                        <span className="text-[13px] text-ink-500">
                          {count} {count === 1 ? 'course' : 'courses'}
                        </span>
                      </span>
                    </Link>
                    </SpotlightCard>
                  );
                })}
          </div>
        </section>
      )}

      {/* ── Featured courses ───────────────────────────────── */}
      <section className="page pt-20">
        <SectionHeader
          eyebrow="Featured"
          title="Highest rated courses"
          action={
            <Link to="/courses" className="btn btn-ghost btn-sm">
              View all <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />
        {loading ? (
          <CourseGridSkeleton />
        ) : featured.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        ) : (
          <EmptyState icon={<BookOpen className="h-6 w-6" />} title="No courses yet" description="New courses are on the way. Check back soon." />
        )}
      </section>

      {/* ── Instructors ────────────────────────────────────── */}
      {topInstructors.length > 0 && (
        <section className="page pt-20">
          <SectionHeader eyebrow="Mentors" title="Learn from practitioners" />
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {topInstructors.map((instructor) => {
              const count = instructorCourseCounts.get(instructor.id) ?? 0;
              return (
                <SpotlightCard key={instructor.id} theme="light" spotlightColor={BRAND} intensity={0.8} borderGlow={1} className="rounded-2xl p-5">
                  <img src={instructor.image} alt="" loading="lazy" className="h-16 w-16 rounded-2xl object-cover" />
                  <h3 className="mt-4 font-bold">{instructor.name}</h3>
                  <p className="text-[13px] text-ink-500">{instructor.jobTitle}</p>
                  <p className="mt-4 border-t border-ink-100 pt-3 text-[13px] font-medium text-ink-600">
                    {count} {count === 1 ? 'course' : 'courses'}
                  </p>
                </SpotlightCard>
              );
            })}
          </div>
        </section>
      )}

      {/* ── CTA ────────────────────────────────────────────── */}
      <section className="page pt-24">
        <div className="relative overflow-hidden rounded-[28px] bg-ink-950 px-6 py-14 text-center sm:px-12">
          <div className="absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" aria-hidden="true">
            <Suspense fallback={null}>
              <DotGrid dotSize={3} gap={20} baseColor="#3a4663" activeColor="#8eadff" proximity={140} glow={0.6} clickShock={false} />
            </Suspense>
          </div>
          <h2 className="relative mx-auto max-w-2xl text-3xl font-extrabold text-white sm:text-4xl">
            Your next skill is one course away.
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-ink-300">
            Pick a course, learn at your own pace, and keep lifetime access to everything you buy.
          </p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/courses" className="btn btn-lg bg-white text-ink-950 hover:bg-ink-100">
              Browse the catalog
            </Link>
            {!user && (
              <Link to="/signup" className="btn btn-lg border border-white/20 text-white hover:bg-white/10">
                Sign up free
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
