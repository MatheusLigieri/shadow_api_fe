interface LoadingProps {
  label?: string;
}

export function Loading({ label = "Carregando..." }: LoadingProps) {
  return (
    <div
      aria-live="polite"
      className="flex items-center gap-3 text-sm text-slate-300"
      role="status"
    >
      <span
        aria-hidden="true"
        className="size-4 animate-spin rounded-full border-2 border-slate-600 border-t-cyan-200 motion-reduce:animate-none"
      />
      {label}
    </div>
  );
}
