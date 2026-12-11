import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, ShoppingBag, Trash2 } from 'lucide-react';
import { useApp } from '../../context/useApp';
import { DeleteModal } from '../../components/common/DeleteModal';
import { EmptyState } from '../../components/common/EmptyState';
import type { CartItem } from '../../services/api';
import { formatPrice } from '../../utils/format';

export const OrderSummary: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { cartTotals } = useApp();
  return (
    <div className="card space-y-5 p-6">
      <h2 className="text-lg font-bold">Order summary</h2>
      <dl className="space-y-3 text-[15px]">
        <div className="flex justify-between text-ink-600">
          <dt>Subtotal</dt>
          <dd className="font-medium text-ink-900">{formatPrice(cartTotals.subtotal)}</dd>
        </div>
        <div className="flex justify-between text-ink-600">
          <dt>Tax (15%)</dt>
          <dd className="font-medium text-ink-900">{formatPrice(cartTotals.tax)}</dd>
        </div>
        <div className="flex items-baseline justify-between border-t border-ink-100 pt-4">
          <dt className="font-semibold text-ink-950">Total</dt>
          <dd className="font-display text-2xl font-extrabold text-ink-950">{formatPrice(cartTotals.total)}</dd>
        </div>
      </dl>
      {children}
    </div>
  );
};

export const ShoppingCartPage: React.FC = () => {
  const { user, cartItems, courses, instructors, removeFromCart } = useApp();
  const navigate = useNavigate();
  const [removeTarget, setRemoveTarget] = useState<CartItem | null>(null);

  if (!user) {
    return (
      <div className="page py-16">
        <EmptyState
          icon={<Lock className="h-6 w-6" />}
          title="Sign in to see your cart"
          description="Your cart is saved to your account so it follows you across devices."
          action={<Link to="/login" className="btn btn-primary">Log in</Link>}
        />
      </div>
    );
  }

  return (
    <div className="page py-10 sm:py-14">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Your cart</h1>
      <p className="mt-2 text-ink-500">
        {cartItems.length} {cartItems.length === 1 ? 'course' : 'courses'}
      </p>

      {cartItems.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" />}
          title="Your cart is empty"
          description="Find a course you like and it will show up here."
          action={<Link to="/courses" className="btn btn-primary">Explore courses</Link>}
        />
      ) : (
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_360px]">
          <ul className="space-y-3">
            {cartItems.map((item) => {
              const course = courses.find((c) => c.id === item.courseId);
              const instructor = course && instructors.find((i) => i.id === course.instructorId);
              return (
                <li key={item.courseId} className="card flex gap-4 p-3 sm:p-4 animate-fade-up">
                  <Link to={`/courses/${item.courseId}`} tabIndex={-1} aria-hidden="true" className="w-28 shrink-0 overflow-hidden rounded-xl bg-ink-100 sm:w-40">
                    <img src={item.imagePath || course?.image} alt="" className="aspect-[16/10] h-full w-full object-cover" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <Link to={`/courses/${item.courseId}`} className="line-clamp-2 font-semibold leading-snug text-ink-950 hover:underline">
                      {item.name || course?.title}
                    </Link>
                    {instructor && <p className="mt-1 text-[13px] text-ink-500">By {instructor.name}</p>}
                    <div className="mt-auto flex items-end justify-between gap-3 pt-3">
                      <button
                        type="button"
                        onClick={() => setRemoveTarget(item)}
                        className="-ml-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[13px] font-medium text-ink-500 transition-colors hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" /> Remove
                      </button>
                      <span className="font-display text-lg font-extrabold">{formatPrice(item.price)}</span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="lg:sticky lg:top-24">
            <OrderSummary>
              <button type="button" onClick={() => navigate('/checkout')} className="btn btn-primary btn-lg w-full">
                Checkout <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </OrderSummary>
          </div>
        </div>
      )}

      <DeleteModal
        isOpen={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        onConfirm={async () => {
          if (removeTarget) {
            await removeFromCart(removeTarget.courseId);
            setRemoveTarget(null);
          }
        }}
        itemName={removeTarget?.name ?? ''}
        itemType="Cart Item"
      />
    </div>
  );
};
