import { useMemo, useState } from 'react';
import { CloseIcon, SearchIcon } from '../Icons';

export interface CommandItem {
  id: string;
  label: string;
  group: string;
  hint?: string;
  onSelect: () => void;
}

interface Props {
  commands: CommandItem[];
  onClose: () => void;
}

export function CommandPalette({ commands, onClose }: Props) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q) ||
        (c.hint && c.hint.toLowerCase().includes(q)),
    );
  }, [commands, query]);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Quick command palette"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" style={{ maxWidth: 520, padding: 16 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            paddingBottom: 12,
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <SearchIcon />
          <input
            autoFocus
            className="input"
            style={{ flex: 1, border: 'none', padding: '4px 0', outline: 'none' }}
            aria-label="Type a command or search"
            placeholder="Jump to view, room blueprint, report ticket, switch theme..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="button" className="btn btn-sm" onClick={onClose} aria-label="Close command palette">
            <CloseIcon />
          </button>
        </div>

        <div style={{ display: 'grid', gap: 5, marginTop: 10, maxHeight: 340, overflowY: 'auto' }}>
          {filtered.length === 0 ? (
            <div style={{ padding: 18, textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              No matching commands found.
            </div>
          ) : (
            filtered.map((cmd) => (
              <button
                key={cmd.id}
                type="button"
                className="view-tab"
                onClick={() => {
                  cmd.onSelect();
                  onClose();
                }}
              >
                <span>
                  <strong style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginRight: 8 }}>
                    [{cmd.group}]
                  </strong>
                  {cmd.label}
                </span>
                {cmd.hint && <span className="kbd">{cmd.hint}</span>}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
