"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

export type DropdownOption<T extends string> = {
  value: T;
  label: string;
  hint?: string;
  disabled?: boolean;
};

type DropdownProps<T extends string> = {
  label: string;
  value: T;
  options: DropdownOption<T>[];
  onChange: (value: T) => void;
};

export default function Dropdown<T extends string>({ label, value, options, onChange }: DropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const selected = options.find((option) => option.value === value) ?? options.find((option) => !option.disabled) ?? options[0];
  const enabledIndexes = options.map((option, index) => (option.disabled ? -1 : index)).filter((index) => index >= 0);

  useEffect(() => {
    if (!open) return;
    function onDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  function toggle() {
    setActive(Math.max(0, options.findIndex((option) => option.value === value)));
    setOpen((current) => !current);
  }

  function choose(index: number) {
    if (options[index]?.disabled) return;
    onChange(options[index].value);
    setOpen(false);
  }

  function moveActive(delta: number) {
    if (!enabledIndexes.length) return;
    const currentPos = enabledIndexes.indexOf(active);
    const nextPos = (Math.max(0, currentPos) + delta + enabledIndexes.length) % enabledIndexes.length;
    setActive(enabledIndexes[nextPos]);
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const delta = event.key === "ArrowDown" ? 1 : -1;
      if (!open) {
        toggle();
        return;
      }
      moveActive(delta);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (open) choose(active);
      else toggle();
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div className="lp-field">
      <span>{label}</span>
      <div ref={rootRef} className={`ap-dropdown${open ? " is-open" : ""}`}>
        <button
          type="button"
          className="ap-dropdown-trigger"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          onClick={toggle}
          onKeyDown={onKeyDown}
        >
          <span>
            {selected.label}
            {selected.hint ? <small>{selected.hint}</small> : null}
          </span>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <ul id={listId} role="listbox" className="ap-dropdown-menu" hidden={!open}>
          {options.map((option, index) => (
            <li
              key={option.value}
              role="option"
              aria-selected={option.value === value}
              aria-disabled={option.disabled || undefined}
              className={`${index === active ? "is-active" : ""}${option.value === value ? " is-selected" : ""}${option.disabled ? " is-disabled" : ""}`}
              onPointerEnter={() => {
                if (!option.disabled) setActive(index);
              }}
              onClick={() => choose(index)}
            >
              <span>{option.label}</span>
              {option.hint ? <small>{option.hint}</small> : null}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
