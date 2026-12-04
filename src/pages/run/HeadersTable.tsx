import type { ReactNode } from "react";
import type { HeaderRow } from "./diffModel";

export interface ChangeItem {
  key: string;
  before: ReactNode;
  after: ReactNode;
}

export function Absent() {
  return <em className="response__muted">(ausente)</em>;
}

interface ChangeListProps {
  items: ChangeItem[];
  labels: { before: string; after: string };
  label: string;
}

export function ChangeList({ items, labels, label }: ChangeListProps) {
  return (
    <div aria-label={label} className="diff-changes" role="region" tabIndex={0}>
      <ul>
        {items.map((item, index) => (
          <li className="diff-change" key={index}>
            <p className="diff-change__path mono">{item.key}</p>
            <dl>
              <div>
                <dt>{labels.before}</dt>
                <dd className="mono">{item.before}</dd>
              </div>
              <div>
                <dt>{labels.after}</dt>
                <dd className="mono">{item.after}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HeaderList({
  rows,
  label,
}: {
  rows: HeaderRow[] | null;
  label: string;
}) {
  if (rows === null) {
    return <p className="diff__note">Headers não registrados nesta run.</p>;
  }
  if (rows.length === 0) {
    return <p className="diff__note">Nenhum header.</p>;
  }
  return (
    <div aria-label={label} className="header-list" role="region" tabIndex={0}>
      <dl>
        {rows.map((row) => (
          <div
            className={row.changed ? "header-list__row is-changed" : "header-list__row"}
            key={row.name}
          >
            <dt className="mono">
              {row.changed && (
                <>
                  <span aria-hidden="true" className="change-glyph">
                    ≠
                  </span>
                  <span className="visually-hidden">diferente: </span>
                </>
              )}
              {row.name}
            </dt>
            <dd className="mono">{row.value === null ? <Absent /> : row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
