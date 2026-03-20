import React, {useEffect, useLayoutEffect, useRef, useState} from "react";
import {createPortal} from "react-dom";
import "./DropdownMenu.css";

export type MenuItem = {
    label: React.ReactNode;
    onClick: () => void;
    closeOnClick?: boolean; // default true
};

type DropdownMenuProps = {
    button: (ctx: { open: boolean; toggle: () => void; close: () => void }) => React.ReactNode;
    items: MenuItem[];
};

export const DropdownMenu: React.FC<DropdownMenuProps> = ({button, items}) => {
    const [open, setOpen] = useState(false);

    const rootRef = useRef<HTMLDivElement | null>(null);
    const buttonRef = useRef<HTMLDivElement | null>(null);
    const panelRef = useRef<HTMLDivElement | null>(null);

    const [pos, setPos] = useState<{ top: number; left: number }>({top: 0, left: 0});

    const closeDropdown = () => setOpen(false);
    const toggle = () => setOpen(v => !v);

    useLayoutEffect(() => {
        if (!open) return;

        const compute = () => {
            const el = buttonRef.current;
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

        const onDown = (e: PointerEvent) => {
            const t = e.target as Node;

            const inRoot = !!rootRef.current && rootRef.current.contains(t);
            const inPanel = !!panelRef.current && panelRef.current.contains(t);

            if (!inRoot && !inPanel) closeDropdown();
        };

        window.addEventListener("pointerdown", onDown, true);
        return () => window.removeEventListener("pointerdown", onDown, true);
    }, [open]);

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeDropdown();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open]);

    return (
        <div ref={rootRef} className="menu-dropdown" style={{WebkitAppRegion: "no-drag"} as any}>
            <div ref={buttonRef} style={{display: "inline-block"}}>
                {button({open, toggle, close: closeDropdown})}
            </div>

            {open &&
                createPortal(
                    <div
                        ref={panelRef}
                        className="dropdown-panel"
                        style={{position: "fixed", top: pos.top, left: pos.left, zIndex: 2000}}
                    >
                        {items.map((it, i) => (
                            <button
                                key={i}
                                type="button"
                                className="dropdown-item"
                                style={{WebkitAppRegion: "no-drag"} as any}
                                onClick={(e) => {
                                    it.onClick();
                                    e.stopPropagation();
                                    if (it.closeOnClick !== false) closeDropdown();
                                }}
                            >
                                {it.label}
                            </button>
                        ))}
                    </div>,
                    document.body
                )}
        </div>
    );
};