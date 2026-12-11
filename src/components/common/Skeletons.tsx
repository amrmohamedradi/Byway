import React from 'react';

export const CourseCardSkeleton: React.FC = () => (
  <div className="card overflow-hidden" aria-hidden="true">
    <div className="skeleton aspect-[16/10] rounded-none" />
    <div className="space-y-3 p-5">
      <div className="skeleton h-3 w-20" />
      <div className="skeleton h-5 w-4/5" />
      <div className="skeleton h-3 w-1/2" />
      <div className="skeleton mt-4 h-6 w-16" />
    </div>
  </div>
);

export const CourseGridSkeleton: React.FC<{ count?: number; className?: string }> = ({
  count = 4,
  className = 'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4',
}) => (
  <div className={className} role="status" aria-label="Loading courses">
    {Array.from({ length: count }).map((_, i) => (
      <CourseCardSkeleton key={i} />
    ))}
  </div>
);
