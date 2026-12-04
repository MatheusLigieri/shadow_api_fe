import { useMemo } from "react";
import type { ComparedResponse } from "../../api/types";
import { buildBodyView, mayBeTruncated } from "./diffModel";

interface BodyPaneProps {
  side: ComparedResponse;
  other: ComparedResponse | null | undefined;
  changed: Set<string>;
  bodyDiff: boolean;
  label: string;
}

export function BodyPane({ side, other, changed, bodyDiff, label }: BodyPaneProps) {
  const view = useMemo(
    () => buildBodyView(side, other, changed, bodyDiff),
    [side, other, changed, bodyDiff],
  );

  if (view.kind === "empty") {
    return (
      <div className="response__block">
        <p className="response__label">Body</p>
        <p className="diff__note">(vazio)</p>
      </div>
    );
  }

  const large = view.kind === "large-json" || (view.kind === "text" && view.large);
  const marked = view.kind === "text" && view.marked && !large;

  return (
    <div className="response__block">
      <p className="response__label">
        {view.kind === "text" ? "Body em texto (não JSON)" : "Body"}
      </p>
      {large && (
        <p className="diff__note">
          Body grande (mais de 200 KB): exibido sem formatação e sem destaque
          das diferenças.
        </p>
      )}
      {mayBeTruncated(side) && (
        <p className="diff__note">
          O serviço guarda até 1 MiB do body; o conteúdo exibido pode estar
          truncado.
        </p>
      )}
      <pre
        aria-label={label}
        className={marked ? "body-view mono is-changed" : "body-view mono"}
        role="region"
        tabIndex={0}
      >
        {view.kind === "json" ? (
          view.groups.map((group, index) =>
            group.marked ? (
              <mark className="body-mark" key={index}>
                <span className="visually-hidden">Diferente: </span>
                {group.lines.map((line, lineIndex) => (
                  <span className="body-line is-changed" key={lineIndex}>
                    <span aria-hidden="true" className="change-glyph">
                      ≠
                    </span>
                    {line}
                  </span>
                ))}
              </mark>
            ) : (
              <span className="body-line" key={index}>
                {group.lines.join("\n")}
              </span>
            ),
          )
        ) : (
          <span className="body-line">
            {marked && (
              <>
                <span aria-hidden="true" className="change-glyph">
                  ≠
                </span>
                <span className="visually-hidden">Body diferente: </span>
              </>
            )}
            {view.text}
          </span>
        )}
      </pre>
    </div>
  );
}
