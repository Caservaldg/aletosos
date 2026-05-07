/* Logo usando el PNG oficial de Aletosos.
   tone='light' → aplica filtro para verlo blanco sobre fondos oscuros. */
export default function Logo({ size = 'md', tone = 'ink', className = '' }) {
  const heights = { sm: 28, md: 36, lg: 48, xl: 72 };
  const h = heights[size] || 36;
  return (
    <img
      src="/aletosos-logo.png"
      alt="Aletosos"
      style={{
        height: h,
        width: 'auto',
        filter: tone === 'light' ? 'brightness(0) invert(1)' : 'none',
      }}
      className={className}
    />
  );
}
