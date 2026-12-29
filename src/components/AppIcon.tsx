import { useState } from 'react';
import { Layers } from 'lucide-react';

interface AppIconProps {
  size?: number;
  className?: string;
  alt?: string;
}

export function AppIcon({ size = 24, className = '', alt = 'RJSP AIO icon' }: AppIconProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        className={`inline-flex items-center justify-center rounded-md bg-[#20242a] border border-white/10 text-[var(--accent-text)] shrink-0 ${className}`}
        style={{ width: size, height: size }}
        aria-label={alt}
      >
        <Layers size={Math.max(12, Math.round(size * 0.62))} strokeWidth={1.8} />
      </span>
    );
  }

  return (
    <img
      src="./icon.png"
      alt={alt}
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      decoding="async"
      onError={() => setFailed(true)}
      className={`shrink-0 object-contain select-none ${className}`}
      style={{ width: size, height: size }}
      draggable={false}
    />
  );
}
