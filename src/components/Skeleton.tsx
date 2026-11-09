interface SkeletonListProps {
  label: string;
  rows?: number;
}

export function SkeletonList({ label, rows = 3 }: SkeletonListProps) {
  return (
    <div aria-busy="true" role="status">
      <span className="sr-only">{label}</span>
      <ul aria-hidden="true" className="grid gap-3">
        {Array.from({ length: rows }, (_, index) => (
          <li
            className="h-16 animate-pulse rounded-xl border border-white/8 bg-slate-800/60 motion-reduce:animate-none"
            key={index}
          />
        ))}
      </ul>
    </div>
  );
}
