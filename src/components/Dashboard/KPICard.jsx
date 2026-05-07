import Card from '../ui/Card';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function KPICard({ label, value, delta, icon: Icon, tone = 'ink', hideDelta }) {
  const up = (delta ?? 0) >= 0;
  return (
    <Card className="p-6 relative overflow-hidden fade-up group">
      {/* Esquina decorativa */}
      <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-[#EEF3F8] opacity-60 group-hover:scale-110 transition-transform duration-700" />

      <div className="relative flex items-start justify-between mb-6">
        <div className="font-ui text-[11px] uppercase tracking-[0.18em] text-slate-500">{label}</div>
        <div
          className={`w-8 h-8 rounded-lg flex items-center justify-center ${
            tone === 'ink' ? 'bg-[#0A1929] text-white' : 'bg-[#EEF3F8] text-[#0F3E5C]'
          }`}
        >
          <Icon size={15} />
        </div>
      </div>
      <div className="relative font-display text-[40px] leading-none text-[#0A1929] tabular">{value}</div>
      {!hideDelta && (
        <div className="relative flex items-center gap-1.5 mt-3">
          {up
            ? <ArrowUpRight size={14} className="text-[#2E7D65]" />
            : <ArrowDownRight size={14} className="text-[#E85D3C]" />}
          <span className={`font-mono text-xs ${up ? 'text-[#2E7D65]' : 'text-[#E85D3C]'}`}>
            {up ? '+' : ''}{delta ?? 0}%
          </span>
          <span className="font-ui text-xs text-slate-500">vs semana previa</span>
        </div>
      )}
    </Card>
  );
}
