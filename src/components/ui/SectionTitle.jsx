export default function SectionTitle({ eyebrow, title, action }) {
  return (
    <div className="flex items-end justify-between mb-6 gap-4">
      <div>
        {eyebrow && (
          <div className="font-ui text-[11px] uppercase tracking-[0.2em] text-slate-500 mb-2">
            {eyebrow}
          </div>
        )}
        <h2 className="font-display text-3xl md:text-4xl text-[#0A1929] leading-none">{title}</h2>
      </div>
      {action}
    </div>
  );
}
