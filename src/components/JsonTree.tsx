import { useState } from 'react';

type JsonPrimitive = string | number | boolean | null;
type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };

interface NodeProps {
  value: JsonValue;
  depth: number;
}

function JsonNode({ value, depth }: NodeProps) {
  const [open, setOpen] = useState(depth < 2);

  if (value === null) return <span className="json-null">null</span>;
  if (typeof value === 'boolean') return <span className="json-bool">{String(value)}</span>;
  if (typeof value === 'number') return <span className="json-number">{value}</span>;
  if (typeof value === 'string') return <span className="json-string">"{value}"</span>;

  const isArray = Array.isArray(value);
  const entries = isArray
    ? (value as JsonValue[]).map((v, i) => [String(i), v] as [string, JsonValue])
    : Object.entries(value as Record<string, JsonValue>);

  const openBracket = isArray ? '[' : '{';
  const closeBracket = isArray ? ']' : '}';

  if (entries.length === 0) {
    return <span className="json-bracket">{openBracket}{closeBracket}</span>;
  }

  return (
    <span className="json-node">
      <button className="json-toggle-row" onClick={() => setOpen(o => !o)}>
        <span className={`json-arrow ${open ? 'open' : ''}`}>
          <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
        </span>
        <span className="json-bracket">{openBracket}</span>
        {!open && (
          <span className="json-count">{entries.length} {isArray ? 'items' : 'keys'}</span>
        )}
        {!open && <span className="json-bracket">{closeBracket}</span>}
      </button>

      {open && (
        <>
          <span className="json-children">
            {entries.map(([k, v], i) => (
              <span key={k} className="json-item">
                {!isArray && <span className="json-key">"{k}"</span>}
                {!isArray && <span className="json-colon">: </span>}
                <JsonNode value={v} depth={depth + 1} />
                {i < entries.length - 1 && <span className="json-comma">,</span>}
              </span>
            ))}
          </span>
          <span className="json-bracket">{closeBracket}</span>
        </>
      )}
    </span>
  );
}

export function JsonTree({ value }: { value: unknown }) {
  return (
    <div className="json-tree">
      <JsonNode value={value as JsonValue} depth={0} />
    </div>
  );
}
