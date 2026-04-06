import React, { useEffect, useState } from 'react';
import { Save, FolderOpen, FilePlus, Trash2, Clock, User } from 'lucide-react';

export default function SaveLoad({
  inv,
  saveStatus,
  savedList,
  onSave,
  onLoad,
  onNew,
  onDelete,
  onFetchList,
}) {
  const [panelOpen, setPanelOpen] = useState(false);

  useEffect(() => {
    if (panelOpen) onFetchList();
  }, [panelOpen, onFetchList]);

  const statusLabel = {
    idle:   null,
    saving: { text: 'Saving…',  cls: 'text-cthulhu-accent' },
    saved:  { text: 'Saved ✓',  cls: 'text-green-400' },
    error:  { text: 'Error!',   cls: 'text-cthulhu-danger' },
  }[saveStatus];

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* New */}
      <button type="button" onClick={onNew} className="btn-ghost flex items-center gap-1.5">
        <FilePlus size={14} />
        New
      </button>

      {/* Save */}
      <button
        type="button"
        onClick={onSave}
        disabled={saveStatus === 'saving'}
        className="btn-primary flex items-center gap-1.5"
      >
        <Save size={14} />
        Save
      </button>

      {/* Status indicator */}
      {statusLabel && (
        <span className={`text-xs font-mono ${statusLabel.cls}`}>{statusLabel.text}</span>
      )}

      {/* Current ID badge */}
      {inv.id && (
        <span className="text-[10px] font-mono text-cthulhu-text-faint bg-cthulhu-surface
                         border border-cthulhu-border rounded px-2 py-0.5 max-w-[160px] truncate"
              title={inv.id}>
          ID: {inv.id.slice(0, 8)}…
        </span>
      )}

      {/* Load panel toggle */}
      <button
        type="button"
        onClick={() => setPanelOpen(v => !v)}
        className="btn-ghost flex items-center gap-1.5"
      >
        <FolderOpen size={14} />
        Load {panelOpen ? '▲' : '▼'}
      </button>

      {/* Load panel */}
      {panelOpen && (
        <div className="w-full mt-2 bg-cthulhu-card border border-cthulhu-border rounded-lg
                        overflow-hidden shadow-glow">
          <div className="px-4 py-2 border-b border-cthulhu-border flex items-center justify-between">
            <span className="text-xs font-mono text-cthulhu-text-dim uppercase tracking-wider">
              Saved Investigators
            </span>
            <button
              type="button"
              onClick={onFetchList}
              className="text-[10px] font-mono text-cthulhu-accent hover:underline"
            >
              Refresh
            </button>
          </div>

          {savedList.length === 0 ? (
            <p className="text-cthulhu-text-faint text-xs font-mono text-center py-6">
              No saved investigators found.
            </p>
          ) : (
            <ul className="divide-y divide-cthulhu-border">
              {savedList.map(item => (
                <li
                  key={item.id}
                  className={`flex items-center justify-between px-4 py-3 hover:bg-cthulhu-surface/40
                               transition-colors ${inv.id === item.id ? 'bg-cthulhu-accent/10' : ''}`}
                >
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-serif text-cthulhu-text truncate">
                      {item.name || 'Unnamed Investigator'}
                    </span>
                    <div className="flex gap-3 mt-0.5">
                      {item.occupation && (
                        <span className="flex items-center gap-1 text-[10px] font-mono text-cthulhu-text-faint">
                          <User size={9} />{item.occupation}
                        </span>
                      )}
                      {item.updatedAt && (
                        <span className="flex items-center gap-1 text-[10px] font-mono text-cthulhu-text-faint">
                          <Clock size={9} />
                          {new Date(item.updatedAt).toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2 ml-3 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => { onLoad(item.id); setPanelOpen(false); }}
                      className="btn-ghost text-xs px-2 py-1"
                    >
                      Load
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      className="text-cthulhu-text-faint hover:text-cthulhu-danger transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
