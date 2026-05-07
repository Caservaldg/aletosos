export default function Card({ children, className = '', as: As = 'div', ...props }) {
  return (
    <As
      className={`bg-white rounded-2xl ring-1 ring-[var(--line)] ${className}`}
      {...props}
    >
      {children}
    </As>
  );
}
