export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled,
  as: As = 'button',
  ...props
}) {
  const variants = {
    primary:   'bg-[#0A1929] text-white hover:bg-[#0F3E5C] ring-[#0A1929]',
    secondary: 'bg-white text-[#0A1929] hover:bg-slate-50 ring-[var(--line)]',
    ghost:     'bg-transparent text-slate-700 hover:bg-slate-100 ring-transparent',
    spark:     'bg-[#E85D3C] text-white hover:bg-[#C24323] ring-[#E85D3C]',
    outline:   'bg-transparent text-[#0A1929] hover:bg-[#0A1929] hover:text-white ring-[#0A1929]',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-sm',
  };
  const isButton = As === 'button';
  return (
    <As
      {...(isButton ? { disabled, type: props.type || 'button' } : {})}
      className={`inline-flex items-center gap-2 font-ui font-medium rounded-full ring-1 ring-inset transition-all duration-200 ${variants[variant]} ${sizes[size]} ${disabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : 'active:scale-[0.98]'} ${className}`}
      {...props}
    >
      {children}
    </As>
  );
}
