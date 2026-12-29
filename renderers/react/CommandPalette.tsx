'use client';

import React, { useEffect, useRef, useState } from 'react';

export interface CommandItem {
  id: string;
  label: string;
  shortcut?: string;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface CommandPaletteProps {
  items: CommandItem[];
  placeholder?: string;
  emptyLabel?: string;
  ariaLabel?: string;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  items,
  placeholder = 'بحث في الأوامر...',
  emptyLabel = 'لا توجد نتائج مطابقة',
  ariaLabel = 'Command palette',
  defaultOpen = false,
  onOpenChange,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const filtered = items.filter((item) =>
    item.label.toLowerCase().includes(query.trim().toLowerCase())
  );

  const closePalette = () => {
    setOpen(false);
    setQuery('');
    setActiveIndex(0);
    onOpenChange?.(false);
    // Restore focus to element that opened the palette
    requestAnimationFrame(() => triggerRef.current?.focus());
  };

  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (!open) {
          triggerRef.current = document.activeElement as HTMLElement | null;
          setOpen(true);
          onOpenChange?.(true);
        } else {
          closePalette();
        }
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, [open]);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closePalette();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === 'Enter' && filtered[activeIndex] && !filtered[activeIndex].disabled) {
      e.preventDefault();
      filtered[activeIndex].onSelect?.();
      closePalette();
    }
  };

  return (
    <div
      className="qhr-command-palette"
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      onClick={(e) => { if (e.target === e.currentTarget) closePalette(); }}
    >
      <div className="qhr-command-palette__dialog">
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls="qhr-command-listbox"
          aria-activedescendant={filtered[activeIndex] ? `qhr-cmd-${filtered[activeIndex].id}` : undefined}
          className="qhr-command-palette__input"
          placeholder={placeholder}
          value={query}
          onChange={(e) => { setQuery(e.target.value); setActiveIndex(0); }}
          onKeyDown={handleKeyDown}
        />
        <ul id="qhr-command-listbox" role="listbox" className="qhr-command-palette__list">
          {filtered.length === 0 ? (
            <li className="qhr-command-palette__empty">{emptyLabel}</li>
          ) : (
            filtered.map((item, idx) => (
              <li
                key={item.id}
                id={`qhr-cmd-${item.id}`}
                role="option"
                aria-selected={idx === activeIndex}
                aria-disabled={item.disabled || undefined}
                className="qhr-command-palette__item"
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => {
                  if (item.disabled) return;
                  item.onSelect?.();
                  closePalette();
                }}
              >
                <span>{item.label}</span>
                {item.shortcut && <kbd className="qhr-kbd">{item.shortcut}</kbd>}
              </li>
            ))
          )}
        </ul>
        <div className="qhr-command-palette__footer">
          <span>↑↓ تنقل</span>
          <span>↵ تأكيد</span>
          <span>Esc إغلاق</span>
        </div>
      </div>
    </div>
  );
};
