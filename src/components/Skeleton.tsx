interface SkeletonListProps {
  label: string;
  rows?: number;
}

export function SkeletonList({ label, rows = 3 }: SkeletonListProps) {
  return (
    <div aria-busy="true" role="status">
      <span className="visually-hidden">{label}</span>
      <ul aria-hidden="true" className="skeleton">
        {Array.from({ length: rows }, (_, index) => (
          <li className="skeleton__row" key={index}>
            <span className="skeleton__bar" />
            <span className="skeleton__bar skeleton__bar--short" />
          </li>
        ))}
      </ul>
    </div>
  );
}
