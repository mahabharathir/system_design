import { useState } from 'react';
import { Layers } from 'lucide-react';

interface ResilientImageProps {
  src?: string;
  alt: string;
  title?: string;
  className?: string;
}

export function ResilientImage({ src, alt, title, className = '' }: ResilientImageProps) {
  const [failed, setFailed] = useState(!src);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-slate-100 blueprint-grid text-slate-600 p-6 ${className}`}
      >
        <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-white border border-slate-200 text-blue-700 mb-3">
          <Layers className="w-6 h-6" />
        </div>
        {title && (
          <p className="font-display text-sm font-semibold text-slate-800 text-center max-w-xs">
            {title}
          </p>
        )}
        <p className="text-xs text-slate-500 text-center mt-1 max-w-xs">
          Architectural blueprint reference view
        </p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
