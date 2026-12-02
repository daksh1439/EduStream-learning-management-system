import React, { useState } from 'react';
import { BookOpen, User as UserIcon } from 'lucide-react';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackType?: 'course' | 'avatar';
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt = '',
  className = '',
  fallbackType = 'course',
  ...rest
}) => {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    if (fallbackType === 'avatar') {
      return (
        <div
          className={`flex items-center justify-center bg-indigo-100 text-indigo-700 font-bold shrink-0 ${className}`}
          title={alt}
        >
          {alt ? alt.charAt(0).toUpperCase() : <UserIcon size={16} />}
        </div>
      );
    }

    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-indigo-900 to-slate-900 text-indigo-200 shrink-0 p-4 text-center ${className}`}
        title={alt}
      >
        <BookOpen size={24} className="text-indigo-400 mb-1 opacity-80" />
        <span className="text-[10px] font-bold line-clamp-1 opacity-70">{alt || 'EduStream Course'}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setHasError(true)}
      loading="lazy"
      {...rest}
    />
  );
};
