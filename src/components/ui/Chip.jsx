export default function Chip({ children, tone = 'slate', className = '' }) {
  const tones = {
    slate: 'bg-slate-100 text-slate-700 ring-slate-200',
    ink:   'bg-[#0A1929] text-white ring-[#0A1929]',
    sea:   'bg-[#EEF3F8] text-[#0F3E5C] ring-[#C5D5E3]',
    spark: 'bg-[#FFF4EE] text-[#C24323] ring-[#F6C2B0]',
    mint:  'bg-[#EEF5F1] text-[#2E7D65] ring-[#BFD9CB]',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-ui font-medium uppercase tracking-wider rounded-full ring-1 ring-inset ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
