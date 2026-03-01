import React, {useEffect, useRef, useState} from "react";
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
    const ref = useRef<HTMLDivElement | null>(null);

    const close = () => setOpen(false);
    const toggle = () => setOpen((v) => !v);

    useEffect(() => {
        if (!open) return;
        const onDown = (e: PointerEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) close();
        };
        window.addEventListener("pointerdown", onDown, true);
        return () => window.removeEventListener("pointerdown", onDown, true);
    }, [open]);

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open]);

    return (
        <div ref={ref} className="menu-dropdown" style={{WebkitAppRegion: "no-drag"} as any}>
            {button({open, toggle, close})}

            {open && (
                <div className="dropdown-panel">
                    {items.map((it, i) => (
                        <button
                            key={i}
                            type="button"
                            className="dropdown-item"
                            style={{WebkitAppRegion: "no-drag"} as any}
                            onClick={() => {
                                it.onClick();
                                if (it.closeOnClick !== false) close();
                            }}
                        >
                            {it.label}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};