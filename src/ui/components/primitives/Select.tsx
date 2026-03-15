import "./Select.css"
import React, {useEffect, useId, useLayoutEffect, useMemo, useRef, useState} from "react";
import {createPortal} from "react-dom";

export type SelectOption<T extends string> = {
    value: T;
    label: string;
    disabled?: boolean;
};

export type SelectProps<T extends string> = {
    value: T | null;
    options: ReadonlyArray<SelectOption<T>>;
    onChange: (value: T) => void;

    placeholder?: string;
    disabled?: boolean;

    className?: string;
    triggerClassName?: string;
    panelClassName?: string;
    itemClassName?: string;
};

export function Select<T extends string>({
                                             value,
                                             options,
                                             onChange,
                                             placeholder = "Select…",
                                             disabled = false,
                                             className,
                                             triggerClassName,
                                             panelClassName,
                                             itemClassName
                                         }: SelectProps<T>) {
    const rootRef = useRef<HTMLDivElement | null>(null);
    const triggerRef = useRef<HTMLButtonElement | null>(null);
    const listRef = useRef<HTMLDivElement | null>(null);

    const [open, setOpen] = useState(false);
    const [pos, setPos] = useState<{ top: number; left: number }>({top: 0, left: 0});
    const [activeIndex, setActiveIndex] = useState<number>(() => {
        const idx = options.findIndex(o => o.value === value);
        return idx >= 0 ? idx : 0;
    });

    const listboxId = useId();

    const selected = useMemo(
        () => options.find(o => o.value === value),
        [options, value]
    );

    useLayoutEffect(() => {
        if (!open) return;

        const compute = () => {
            const el = triggerRef.current;
            if (!el) return;
            const rect = el.getBoundingClientRect();
            setPos({top: rect.bottom + 6, left: rect.left});
        };

        compute();
        window.addEventListener("resize", compute);
        window.addEventListener("scroll", compute, true);
        return () => {
            window.removeEventListener("resize", compute);
            window.removeEventListener("scroll", compute, true);
        };
    }, [open]);

    useEffect(() => {
        if (!open) return;

        const onPointerDown = (e: PointerEvent) => {
            const t = e.target as Node;
            const inRoot = !!rootRef.current && rootRef.current.contains(t);
            const inPanel = !!listRef.current && listRef.current.contains(t);
            if (!inRoot && !inPanel) {
                setOpen(false);
            }
        };

        window.addEventListener("pointerdown", onPointerDown, true);
        return () => window.removeEventListener("pointerdown", onPointerDown, true);
    }, [open]);

    useEffect(() => {
        if (!open) return;

        const idx = options.findIndex(o => o.value === value);
        setActiveIndex(idx >= 0 ? idx : 0);

        queueMicrotask(() => listRef.current?.focus());
    }, [open, options, value]);

    const commit = (idx: number) => {
        const opt = options[idx];
        if (!opt || opt.disabled) return;
        onChange(opt.value);
        setOpen(false);
        queueMicrotask(() => triggerRef.current?.focus());
    };

    const move = (delta: number) => {
        if (options.length === 0) return;

        let i = activeIndex;
        for (let step = 0; step < options.length; step++) {
            i = (i + delta + options.length) % options.length;
            if (!options[i]?.disabled) break;
        }
        setActiveIndex(i);

        queueMicrotask(() => {
            const list = listRef.current;
            if (!list) return;
            const el = list.querySelector<HTMLElement>(`[data-index="${i}"]`);
            el?.scrollIntoView({block: "nearest"});
        });
    };

    const onTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
        if (disabled) return;

        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setOpen(true);
        } else if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen(v => !v);
        }
    };

    const onListKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (e.key === "Escape") {
            e.preventDefault();
            setOpen(false);
            queueMicrotask(() => triggerRef.current?.focus());
            return;
        }

        if (e.key === "ArrowDown") {
            e.preventDefault();
            move(+1);
            return;
        }

        if (e.key === "ArrowUp") {
            e.preventDefault();
            move(-1);
            return;
        }

        if (e.key === "Home") {
            e.preventDefault();
            setActiveIndex(0);
            return;
        }

        if (e.key === "End") {
            e.preventDefault();
            setActiveIndex(options.length - 1);
            return;
        }

        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            commit(activeIndex);
            return;
        }

        if (e.key.length === 1) {
            const ch = e.key.toLowerCase();
            const start = (activeIndex + 1) % options.length;

            for (let off = 0; off < options.length; off++) {
                const idx = (start + off) % options.length;
                const o = options[idx];
                if (o.disabled) continue;
                if (o.label.toLowerCase().startsWith(ch)) {
                    setActiveIndex(idx);
                    break;
                }
            }
        }
    };

    return (
        <div
            className={`menu-dropdown ${className ?? ""}`}
            ref={rootRef}
        >
            <button
                ref={triggerRef}
                type="button"
                className={`glass-button nopop select-trigger ${triggerClassName ?? ""}`}
                disabled={disabled}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={listboxId}
                onClick={() => !disabled && setOpen(v => !v)}
                onKeyDown={onTriggerKeyDown}
            >
                <span className="select-trigger-label">
                    {selected?.label ?? placeholder}
                </span>

                {/* caret */}
                <svg className={`select-caret ${open ? "open" : ""}`} width="14" height="14" viewBox="0 0 16 16">
                    <path d="M4 6.5 L8 10.5 L12 6.5" fill="none" stroke="currentColor" strokeWidth="2"
                          strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
            </button>

            {open &&
                createPortal(
                    <div
                        id={listboxId}
                        className={`dropdown-panel select-panel ${panelClassName ?? ""}`}
                        role="listbox"
                        tabIndex={-1}
                        ref={listRef}
                        style={{position: "fixed", top: pos.top, left: pos.left, zIndex: 2000}}
                        aria-activedescendant={`${listboxId}-opt-${activeIndex}`}
                        onKeyDown={onListKeyDown}
                    >
                        {options.map((opt, i) => {
                            const isSelected = opt.value === value;
                            const isActive = i === activeIndex;

                            return (
                                <button
                                    key={opt.value}
                                    id={`${listboxId}-opt-${i}`}
                                    type="button"
                                    role="option"
                                    aria-selected={isSelected}
                                    disabled={opt.disabled}
                                    data-index={i}
                                    className={[
                                        "dropdown-item",
                                        "select-item",
                                        itemClassName ?? "",
                                        isSelected ? "is-selected" : "",
                                        isActive ? "is-active" : "",
                                        opt.disabled ? "is-disabled" : ""
                                    ].join(" ")}
                                    onMouseEnter={() => setActiveIndex(i)}
                                    onClick={() => commit(i)}
                                >
                                    <span className="select-item-label">{opt.label}</span>
                                    {isSelected && (
                                        <span className="select-check" aria-hidden="true">
                                            ✓
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>,
                    document.body
                )}
        </div>
    );
}