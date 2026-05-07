import { X } from 'lucide-react';

/* Modal mobile-first: en móvil sube desde abajo, en escritorio se centra.
   Cierre por backdrop o tecla escape no incluidos por intencionalidad —
   los formularios deben confirmarse o cerrarse explícitamente. */
export default function Modal({ open, onClose, title, eyebrow, children, footer, maxW = 'lg:max-w-2xl' }) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end lg:items-center justify-center bg-[#0A1929]/70 backdrop-blur-md p-0 lg:p-8"
      onClick={onClose}
    >
      <div
        className={`bg-white w-full ${maxW} rounded-t-3xl lg:rounded-3xl max-h-[92vh] overflow-y-auto fade-up shadow-2xl shadow-[#0A1929]/30`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-[var(--line)] px-6 py-4 flex items-center justify-between z-10">
          <div>
            {eyebrow && (
              <div className="font-ui text-[10px] uppercase tracking-[0.2em] text-slate-500">
                {eyebrow}
              </div>
            )}
            <div className="font-display text-xl text-[#0A1929]">{title}</div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-6">{children}</div>
        {footer && (
          <div className="sticky bottom-0 bg-white border-t border-[var(--line)] px-6 py-4 flex flex-wrap items-center gap-2 justify-end">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
