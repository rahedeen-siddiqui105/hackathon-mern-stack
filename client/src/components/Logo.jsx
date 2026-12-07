export default function Logo({ size = 'md', withText = true, light = false }) {
  const sizes = {
    sm: { mark: 'w-7 h-7', text: 'text-lg', urdu: 'text-xs' },
    md: { mark: 'w-9 h-9', text: 'text-xl', urdu: 'text-xs' },
    lg: { mark: 'w-14 h-14', text: 'text-3xl', urdu: 'text-sm' },
    xl: { mark: 'w-20 h-20', text: 'text-5xl', urdu: 'text-lg' },
  };
  const s = sizes[size];

  return (
    <div className="flex items-center gap-2.5">
      <div className={`${s.mark} logo-gradient rounded-xl flex items-center justify-center shadow-md shadow-emerald-900/20 relative overflow-hidden`}>
        <svg viewBox="0 0 24 24" className="w-2/3 h-2/3 text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2L4 6v6c0 5 3.5 9.5 8 10 4.5-.5 8-5 8-10V6l-8-4z"/>
          <path d="M9 12l2 2 4-4" />
        </svg>
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent"></div>
      </div>
      {withText && (
        <div className="flex flex-col leading-none">
          <span className={`${s.text} font-brand font-bold ${light ? 'text-white' : 'text-sahulat-dark'} tracking-tight`}>
            Sahulat
          </span>
          <span className={`${s.urdu} font-urdu ${light ? 'text-emerald-100' : 'text-sahulat'} mt-0.5`}>
            سہولت
          </span>
        </div>
      )}
    </div>
  );
}
