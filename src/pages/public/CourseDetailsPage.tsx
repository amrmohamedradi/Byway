import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Award, BarChart3, Check, ChevronRight, Infinity as InfinityIcon, Loader2, SearchX, ShoppingBag, Star } from 'lucide-react';
import { useApp } from '../../context/useApp';
import { CourseCard } from '../../components/common/CourseCard';
import { EmptyState } from '../../components/common/EmptyState';
import { getCourse, getSimilarCourses } from '../../services/api';
import type { Course } from '../../context/appTypes';
import { formatPrice } from '../../utils/format';

const DetailsSkeleton: React.FC = () => (
  <div className="page py-12" role="status" aria-label="Loading course">
    <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
      <div className="space-y-4">
        <div className="skeleton h-4 w-40" />
        <div className="skeleton h-12 w-4/5" />
        <div className="skeleton h-5 w-3/5" />
        <div className="skeleton mt-8 h-40 w-full" />
      </div>
      <div className="skeleton h-[420px] rounded-2xl" />
    </div>
  </div>
);

export const CourseDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, courses, instructors, cart, addToCart } = useApp();

  const fromCatalog = courses.find((c) => c.id === id);
  const [fetched, setFetched] = useState<Course | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing'>(fromCatalog ? 'ready' : 'loading');
  const [similar, setSimilar] = useState<Course[]>([]);
  const [busy, setBusy] = useState<'cart' | 'buy' | null>(null);

  const course = fromCatalog ?? (fetched?.id === id ? fetched : null);

  // Fetch directly when the course isn't in the locally loaded catalog
  // (deep link, or beyond the first page of courses).
  useEffect(() => {
    if (!id || fromCatalog) {
      setStatus('ready');
      return;
    }
    let cancelled = false;
    setStatus('loading');
    getCourse(id)
      .then((c) => !cancelled && (setFetched(c), setStatus('ready')))
      .catch(() => !cancelled && setStatus('missing'));
    return () => {
      cancelled = true;
    };
  }, [id, fromCatalog]);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    getSimilarCourses(id)
      .then((list) => !cancelled && setSimilar(list))
      .catch(() => !cancelled && setSimilar([]));
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (status === 'loading' && !course) return <DetailsSkeleton />;

  if (!course) {
    return (
      <div className="page py-16">
        <EmptyState
          icon={<SearchX className="h-6 w-6" />}
          title="Course not found"
          description="It may have been removed, or the link is incorrect."
          action={<Link to="/courses" className="btn btn-primary">Browse courses</Link>}
        />
      </div>
    );
  }

  const instructor = instructors.find((i) => i.id === course.instructorId);
  const isInCart = cart.includes(course.id);

  const requireUser = (message: string) => {
    if (user) return true;
    toast.error(message, { id: 'auth-required' });
    navigate('/login', { state: { from: `/courses/${course.id}` } });
    return false;
  };

  const handleAddToCart = async () => {
    if (isInCart) return navigate('/cart');
    if (!requireUser('Please sign in to add courses to your cart')) return;
    setBusy('cart');
    try {
      await addToCart(course.id);
      toast.success('Added to cart', { id: `cart-${course.id}` });
    } catch {
      /* error toast already shown by the API layer */
    } finally {
      setBusy(null);
    }
  };

  const handleBuyNow = async () => {
    if (!requireUser('Please sign in to purchase courses')) return;
    setBusy('buy');
    try {
      // Must finish before navigating, otherwise checkout opens with an empty cart.
      if (!isInCart) await addToCart(course.id);
      navigate('/checkout');
    } catch {
      setBusy(null);
    }
  };

  const highlights = [
    { icon: BarChart3, label: course.level },
    { icon: InfinityIcon, label: 'Lifetime access' },
    { icon: Award, label: 'Certificate of completion' },
  ];

  const purchaseActions = (
    <div className="grid gap-2.5">
      <button type="button" onClick={handleAddToCart} disabled={busy !== null} className={`btn btn-lg w-full ${isInCart ? 'btn-secondary' : 'btn-primary'}`}>
        {busy === 'cart' ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : isInCart ? <Check className="h-4 w-4" aria-hidden="true" /> : <ShoppingBag className="h-4 w-4" aria-hidden="true" />}
        {isInCart ? 'In cart — view cart' : 'Add to cart'}
      </button>
      <button type="button" onClick={handleBuyNow} disabled={busy !== null} className="btn btn-brand btn-lg w-full">
        {busy === 'buy' && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        Buy now
      </button>
    </div>
  );

  return (
    <div className="pb-28 lg:pb-0">
      {/* Header band */}
      <section className="border-b border-ink-200/70 bg-ink-50">
        <div className="page grid gap-10 py-10 lg:grid-cols-[1fr_380px] lg:py-14">
          <div className="animate-fade-up">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px] text-ink-500">
              <Link to="/courses" className="py-1 hover:text-ink-950">Courses</Link>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              <Link to={`/courses?category=${encodeURIComponent(course.category)}`} className="py-1 hover:text-ink-950">{course.category}</Link>
            </nav>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-[42px]">{course.title}</h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-600 line-clamp-3">{course.description}</p>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
              {course.rate > 0 && (
                <span className="inline-flex items-center gap-1.5 font-semibold text-ink-900">
                  <Star className="h-4 w-4 fill-star-400 text-star-400" aria-hidden="true" />
                  {course.rate.toFixed(1)} rating
                </span>
              )}
              {instructor && (
                <span className="inline-flex items-center gap-2 text-ink-600">
                  <img src={instructor.image} alt="" className="h-7 w-7 rounded-full object-cover" />
                  By <span className="font-semibold text-ink-900">{instructor.name}</span>
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="page grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-12 py-10 lg:py-14">
          <section>
            <h2 className="text-xl font-bold">What's included</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-3">
              {highlights.map(({ icon: Icon, label }) => (
                <li key={label} className="card flex items-center gap-3 p-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700" aria-hidden="true">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-sm font-medium text-ink-800">{label}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold">About this course</h2>
            <p className="mt-4 whitespace-pre-line text-[16px] leading-[1.75] text-ink-700">{course.description}</p>
          </section>

          {instructor && (
            <section>
              <h2 className="text-xl font-bold">Your instructor</h2>
              <div className="card mt-5 flex flex-col gap-5 p-6 sm:flex-row">
                <img src={instructor.image} alt="" className="h-20 w-20 shrink-0 rounded-2xl object-cover" />
                <div>
                  <h3 className="text-lg font-bold">{instructor.name}</h3>
                  <p className="text-sm text-brand-700">{instructor.jobTitle}</p>
                  {instructor.bio && <p className="mt-3 leading-relaxed text-ink-600">{instructor.bio}</p>}
                </div>
              </div>
            </section>
          )}
        </div>

        {/* Purchase card — overlaps the header band on desktop */}
        <aside className="hidden lg:block">
          <div className="card sticky top-24 -mt-64 overflow-hidden shadow-lift">
            <div className="aspect-[16/10] bg-ink-100">
              <img src={course.image} alt="" className="h-full w-full object-cover" />
            </div>
            <div className="space-y-5 p-6">
              <p className="font-display text-3xl font-extrabold">{formatPrice(course.cost)}</p>
              {purchaseActions}
              <p className="text-center text-[13px] text-ink-500">One-time payment · Lifetime access</p>
            </div>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="page pt-8">
          <h2 className="mb-6 text-2xl font-extrabold">More in {course.category}</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((c) => (
              <CourseCard key={c.id} course={c} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile purchase bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink-200 bg-white/95 p-3 backdrop-blur lg:hidden">
        <div className="page flex items-center gap-3 px-1">
          <div className="min-w-0">
            <p className="font-display text-xl font-extrabold">{formatPrice(course.cost)}</p>
            <p className="truncate text-[12px] text-ink-500">Lifetime access</p>
          </div>
          <div className="ml-auto flex gap-2">
            <button type="button" onClick={handleAddToCart} disabled={busy !== null} className="btn btn-secondary" aria-label={isInCart ? 'View cart' : 'Add to cart'}>
              {isInCart ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
            </button>
            <button type="button" onClick={handleBuyNow} disabled={busy !== null} className="btn btn-brand">
              {busy === 'buy' && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />} Buy now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
