import React, { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
  group?: string;
}

interface SearchableSelectProps {
  /** Name attribute passed to the hidden <input> for form submission. */
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: (string | SelectOption)[];
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  /** Extra CSS classes applied to the wrapper div. */
  className?: string;
  /** Explicit id for the trigger button (auto-generated if omitted). */
  id?: string;
  /** Variant controls background/border colour to match the surrounding form. */
  variant?: 'default' | 'slate';
}

/**
 * Accessible, keyboard-navigable, searchable dropdown.
 * Renders a hidden <input name={name} value={value}> so standard FormData works.
 */
export function SearchableSelect({
  name,
  value,
  onChange,
  options,
  placeholder = 'Select…',
  required,
  disabled,
  className,
  id,
  variant = 'default',
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlighted, setHighlighted] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const uid = useId();
  const btnId = id ?? `ss-${uid}`;
  const listId = `${btnId}-list`;

  // Normalize all options to { value, label }
  const normalized: SelectOption[] = options.map((o) =>
    typeof o === 'string' ? { value: o, label: o } : o,
  );

  const filtered = query.trim()
    ? normalized.filter((o) =>
        o.label.toLowerCase().includes(query.toLowerCase()),
      )
    : normalized;

  const selectedLabel = normalized.find((o) => o.value === value)?.label ?? '';

  // ── Open / close helpers ────────────────────────────────────────────────
  const openDropdown = () => {
    if (disabled) return;
    setOpen(true);
    setQuery('');
    setHighlighted(value ? normalized.findIndex((o) => o.value === value) : -1);
    // Delay focus so the input is mounted
    requestAnimationFrame(() => searchRef.current?.focus());
  };

  const close = () => {
    setOpen(false);
    setQuery('');
    setHighlighted(-1);
  };

  const selectOption = (opt: SelectOption) => {
    onChange(opt.value);
    close();
  };

  const clearValue = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
  };

  // ── Outside-click to close ───────────────────────────────────────────────
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) close();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  // ── Scroll highlighted item into view ───────────────────────────────────
  useEffect(() => {
    if (highlighted < 0 || !listRef.current) return;
    const el = listRef.current.children[highlighted] as HTMLElement | undefined;
    el?.scrollIntoView({ block: 'nearest' });
  }, [highlighted]);

  // ── Keyboard navigation on trigger (when closed) ────────────────────────
  const onTriggerKeyDown = (e: React.KeyboardEvent) => {
    if (['Enter', ' ', 'ArrowDown'].includes(e.key)) {
      e.preventDefault();
      openDropdown();
    }
  };

  // ── Keyboard navigation on search input (when open) ──────────────────────
  const onSearchKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'Escape':
        e.preventDefault();
        close();
        break;
      case 'ArrowDown':
        e.preventDefault();
        setHighlighted((h) => Math.min(h + 1, filtered.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlighted((h) => Math.max(h - 1, 0));
        break;
      case 'Enter':
        if (highlighted >= 0 && filtered[highlighted]) {
          e.preventDefault();
          selectOption(filtered[highlighted]);
        }
        break;
      case 'Tab':
        close();
        break;
    }
  };

  // ── Styling variants ─────────────────────────────────────────────────────
  const bg = variant === 'slate' ? 'bg-slate-50' : 'bg-gray-50';
  const border = variant === 'slate' ? 'border-slate-200' : 'border-gray-200';
  const openRing = 'ring-2 ring-primary/20 border-primary';

  return (
    <div ref={containerRef} className={`relative ${className ?? ''}`}>
      {/* Hidden input for form submission */}
      <input type="hidden" name={name} value={value} required={required} />

      {/* ── Trigger button ─────────────────────────────────────────────── */}
      <button
        type="button"
        id={btnId}
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={open ? listId : undefined}
        aria-required={required}
        aria-label={selectedLabel || placeholder}
        disabled={disabled}
        onClick={openDropdown}
        onKeyDown={onTriggerKeyDown}
        className={[
          'w-full flex items-center justify-between gap-2 text-sm rounded-xl p-3 text-left',
          'border transition-colors focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary',
          bg,
          border,
          open ? openRing : '',
          disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-gray-300',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <span className={`truncate ${selectedLabel ? 'text-gray-900' : 'text-gray-400'}`}>
          {selectedLabel || placeholder}
        </span>
        <span className="flex items-center gap-1 shrink-0">
          {value && !required && (
            <span
              role="button"
              aria-label="Clear selection"
              tabIndex={-1}
              onClick={clearValue}
              className="p-0.5 rounded text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-3.5 h-3.5" aria-hidden />
            </span>
          )}
          <ChevronDown
            className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
            aria-hidden
          />
        </span>
      </button>

      {/* ── Dropdown panel ─────────────────────────────────────────────── */}
      {open && (
        <div
          className="absolute z-50 mt-1.5 w-full bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden"
          role="dialog"
          aria-label={`Search and select ${placeholder}`}
        >
          {/* Search field */}
          <div className="p-2 border-b border-gray-100">
            <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
              <Search className="w-4 h-4 text-gray-400 shrink-0" aria-hidden />
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setHighlighted(0);
                }}
                onKeyDown={onSearchKeyDown}
                placeholder="Search…"
                autoComplete="off"
                aria-label="Search options"
                className="flex-1 bg-transparent text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none min-w-0"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setQuery('');
                    setHighlighted(-1);
                    searchRef.current?.focus();
                  }}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-3.5 h-3.5" aria-hidden />
                </button>
              )}
            </div>
          </div>

          {/* Options */}
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label={placeholder}
            className="max-h-60 overflow-y-auto py-1 overscroll-contain"
          >
            {filtered.length === 0 ? (
              <li className="px-4 py-4 text-sm text-gray-400 text-center select-none">
                No results for "{query}"
              </li>
            ) : (
              filtered.map((opt, idx) => {
                const isSelected = opt.value === value;
                const isHighlighted = idx === highlighted;
                return (
                  <li
                    key={opt.value}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => selectOption(opt)}
                    onMouseEnter={() => setHighlighted(idx)}
                    className={[
                      'px-4 py-2.5 text-sm cursor-pointer transition-colors select-none',
                      isSelected
                        ? 'bg-primary/10 text-primary font-semibold'
                        : isHighlighted
                        ? 'bg-gray-50 text-gray-900'
                        : 'text-gray-700 hover:bg-gray-50',
                    ].join(' ')}
                  >
                    {opt.label}
                    {isSelected && (
                      <span className="float-right text-primary" aria-hidden>
                        ✓
                      </span>
                    )}
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
