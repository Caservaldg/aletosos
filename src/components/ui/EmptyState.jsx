/* Estado vacío editorial — italiano y sereno, no aséptico.
   Aparece cuando la consulta a Supabase devuelve cero filas. */
export default function EmptyState({ title, hint, icon: Icon, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6 fade-up">
      {Icon && (
        <div className="w-14 h-14 rounded-2xl bg-[#EEF3F8] ring-1 ring-[#C5D5E3] text-[#0F3E5C] flex items-center justify-center mb-5">
          <Icon size={22} strokeWidth={1.6} />
        </div>
      )}
      <h3 className="font-display italic text-2xl text-[#0A1929] leading-tight max-w-sm">
        {title}
      </h3>
      {hint && (
        <p className="font-ui text-sm text-slate-500 mt-2 max-w-sm">{hint}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
