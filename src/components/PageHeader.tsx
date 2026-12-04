import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  description?: ReactNode;
  meta?: ReactNode;
}

export function PageHeader({ title, description, meta }: PageHeaderProps) {
  return (
    <div className="page-header">
      <h1 className="page-header__title">{title}</h1>
      {description && <p className="page-header__lead">{description}</p>}
      {meta && <div className="page-header__meta">{meta}</div>}
    </div>
  );
}
