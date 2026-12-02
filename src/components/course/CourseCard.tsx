import React from 'react';
import { Link } from 'react-router-dom';
import { Course } from '../../types';
import { StarRating } from '../common/StarRating';
import { Badge } from '../common/Badge';
import { SafeImage } from '../common/SafeImage';
import { Clock, BookOpen, PlayCircle, Users } from 'lucide-react';

interface CourseCardProps {
  course: Course;
  isEnrolled?: boolean;
}

export const CourseCard: React.FC<CourseCardProps> = ({ course, isEnrolled }) => {
  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours === 0) return `${minutes}m`;
    return `${hours}h ${minutes > 0 ? `${minutes}m` : ''}`;
  };

  const levelColorMap: Record<string, 'primary' | 'secondary' | 'warning' | 'danger'> = {
    Beginner: 'secondary',
    Intermediate: 'primary',
    Advanced: 'danger',
    'All Levels': 'warning',
  };

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-xl hover:border-indigo-200 transition-all duration-300 flex flex-col h-full">
      {/* Thumbnail with Overlay */}
      <Link to={`/courses/${course.slug}`} className="relative block overflow-hidden aspect-video bg-slate-100">
        <SafeImage
          src={course.thumbnail}
          alt={course.title}
          fallbackType="course"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-white/90 text-indigo-600 flex items-center justify-center shadow-lg transform scale-90 group-hover:scale-100 transition-transform">
            <PlayCircle size={28} className="stroke-[2.5]" />
          </div>
        </div>

        {/* Free Preview badge if has preview lessons */}
        <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
          <Badge variant="purple" size="sm">
            {course.category}
          </Badge>
          {course.sections?.some((s) => s.lessons.some((l) => l.isPreview)) && (
            <Badge variant="success" size="sm">
              Free Preview Available
            </Badge>
          )}
        </div>

        <div className="absolute bottom-3 left-3 text-white text-xs font-semibold drop-shadow-md flex items-center gap-2">
          <span className="flex items-center gap-1 bg-slate-900/70 backdrop-blur-xs px-2 py-0.5 rounded-md">
            <Clock size={12} />
            {formatDuration(course.totalDurationSec)}
          </span>
          <span className="flex items-center gap-1 bg-slate-900/70 backdrop-blur-xs px-2 py-0.5 rounded-md">
            <BookOpen size={12} />
            {course.lessonsCount} lessons
          </span>
        </div>
      </Link>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
          <Badge variant={levelColorMap[course.level] || 'secondary'} size="sm">
            {course.level}
          </Badge>
          <div className="flex items-center gap-1 text-slate-500 font-medium">
            <Users size={13} />
            <span>{course.enrollCount.toLocaleString()} enrolled</span>
          </div>
        </div>

        <Link to={`/courses/${course.slug}`}>
          <h3 className="font-bold text-slate-900 text-base group-hover:text-indigo-600 transition-colors line-clamp-2 leading-snug mb-1.5">
            {course.title}
          </h3>
        </Link>

        <p className="text-xs text-slate-500 line-clamp-2 mb-3 leading-relaxed flex-1">
          {course.subtitle}
        </p>

        {/* Instructor & Rating */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-600 mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <SafeImage
              src={course.instructor.avatar}
              alt={course.instructor.name}
              fallbackType="avatar"
              className="w-6 h-6 rounded-full object-cover shrink-0"
            />
            <span className="truncate font-medium">{course.instructor.name}</span>
          </div>
          <StarRating rating={course.avgRating} totalRatings={course.totalRatings} size={13} />
        </div>

        {/* Pricing / CTA */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-black text-slate-900">
              {course.price === 0 ? 'Free' : `₹${course.price.toLocaleString()}`}
            </span>
            {course.originalPrice > course.price && (
              <span className="text-xs text-slate-400 line-through">
                ₹{course.originalPrice.toLocaleString()}
              </span>
            )}
          </div>

          {isEnrolled ? (
            <Link
              to={`/learn/${course.id}`}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs hover:shadow-md transition-all flex items-center gap-1"
            >
              Continue Learning
            </Link>
          ) : (
            <Link
              to={`/courses/${course.slug}`}
              className="px-3.5 py-1.5 bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white rounded-xl text-xs font-semibold transition-all border border-indigo-200 hover:border-transparent"
            >
              View Syllabus
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};
