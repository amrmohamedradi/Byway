import React from 'react';
import { Link } from 'react-router-dom';
import type { Course } from '../../context/appTypes';
import { useApp } from '../../context/useApp';
import { Eye, Pencil, Star, Trash2 } from 'lucide-react';
import { formatPrice } from '../../utils/format';

interface CourseCardProps {
  course: Course;
  isAdmin?: boolean;
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export const CourseCard: React.FC<CourseCardProps> = ({
  course,
  isAdmin = false,
  onView,
  onEdit,
  onDelete,
}) => {
  const { instructors } = useApp();
  const instructor = instructors.find((i) => i.id === course.instructorId);

  const content = (
    <article className="card group flex h-full flex-col overflow-hidden hover-lift">
      <div className="relative aspect-[16/10] overflow-hidden bg-ink-100">
        <img
          src={course.image}
          alt=""
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover group-hover-zoom"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[12px] font-semibold text-ink-800 shadow-sm">
          {course.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-[12px] font-medium uppercase tracking-wider text-ink-500">{course.level}</p>
        <h3 className="mt-1.5 line-clamp-2 font-display text-[17px] font-bold leading-snug">{course.title}</h3>

        {instructor && (
          <div className="mt-3 flex items-center gap-2">
            <img src={instructor.image} alt="" loading="lazy" className="h-6 w-6 rounded-full object-cover" />
            <span className="truncate text-[13px] text-ink-600">{instructor.name}</span>
          </div>
        )}

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <span className="font-display text-xl font-extrabold text-ink-950">{formatPrice(course.cost)}</span>
          {course.rate > 0 && (
            <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-ink-700">
              <Star className="h-4 w-4 fill-star-400 text-star-400" aria-hidden="true" />
              {course.rate.toFixed(1)}
            </span>
          )}
        </div>

        {isAdmin && (
          <div className="mt-4 flex items-center gap-1 border-t border-ink-100 pt-3" onClick={(e) => e.stopPropagation()}>
            {[
              { label: 'View course', icon: Eye, onClick: onView, tone: 'text-ink-600 hover:bg-ink-100' },
              { label: 'Edit course', icon: Pencil, onClick: onEdit, tone: 'text-brand-600 hover:bg-brand-50' },
              { label: 'Delete course', icon: Trash2, onClick: onDelete, tone: 'text-red-600 hover:bg-red-50' },
            ].map(({ label, icon: Icon, onClick, tone }) => (
              <button
                key={label}
                type="button"
                aria-label={label}
                title={label}
                onClick={(e) => {
                  e.preventDefault();
                  onClick?.();
                }}
                className={`grid h-9 w-9 place-items-center rounded-lg transition-[background-color,transform] duration-150 active:scale-95 ${tone}`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </button>
            ))}
          </div>
        )}
      </div>
    </article>
  );

  if (isAdmin) {
    return (
      <div onClick={onView} className="h-full cursor-pointer">
        {content}
      </div>
    );
  }

  return (
    <Link to={`/courses/${course.id}`} className="block h-full rounded-2xl" aria-label={course.title}>
      {content}
    </Link>
  );
};
