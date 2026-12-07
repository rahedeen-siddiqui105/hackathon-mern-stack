export default function Logo({ size = 'md', withTagline = false, light = false }) {
  const sizes = {
    sm: { mark: 22, text: 'text-lg', tagline: 'text-[10px]' },
    md: { mark: 28, text: 'text-xl', tagline: 'text-[11px]' },
    lg: { mark: 40, text: 'text-3xl', tagline: 'text-sm' },
    xl: { mark: 64, text: 'text-5xl', tagline: 'text-base' },
  };
  const s = sizes[size];

  return (
    <div className="flex items-center gap-2.5">
      {/* Two-circle interlocking mark */}
      <svg width={s.mark} height={s.mark} viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" className="flex-shrink-0">
        <circle cx="18" cy="24" r="14" fill="#2563eb" fillOpacity="0.95" />
        <circle cx="30" cy="24" r="14" fill="#10b981" fillOpacity="0.9" />
        <path d="M 22 15 A 10 10 0 0 1 22 33 A 10 10 0 0 1 22 15 Z" fill="#0d7a56" opacity="0.6" />
      </svg>

      {/* Wordmark + optional tagline */}
      <div className="flex items-baseline gap-2">
        <span className={`${s.text} font-brand font-bold tracking-tight ${light ? 'text-white' : 'text-gray-900'}`}>
          Sahulat
        </span>
        {withTagline && (
          <span className={`${s.tagline} ${light ? 'text-gray-300' : 'text-gray-500'} font-normal hidden sm:inline`}>
            one app for everyday services
          </span>
        )}
      </div>
    </div>
  );
}
