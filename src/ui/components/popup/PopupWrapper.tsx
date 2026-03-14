import React, {useEffect, useRef} from "react";
import {createPortal} from "react-dom";
import "./PopupWrapper.css";

type PopupWrapperProps = {
    isOpen: boolean;
    onClose: () => void;
    children: React.ReactNode;
};

let popupStack: number[] = [];
let popupIdCounter = 0;

const PopupWrapper: React.FC<PopupWrapperProps> = ({isOpen, onClose, children}) => {
    const popupIdRef = useRef<number | null>(null);

    if (popupIdRef.current === null) {
        popupIdRef.current = ++popupIdCounter;
    }

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        const popupId = popupIdRef.current!;
        popupStack = [...popupStack.filter((id) => id !== popupId), popupId];

        return () => {
            popupStack = popupStack.filter((id) => id !== popupId);
        };
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            const popupId = popupIdRef.current!;
            const isTopmost = popupStack[popupStack.length - 1] === popupId;

            if (e.key === "Escape" && isTopmost) {
                onClose();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, onClose]);

    const portalRoot = document.getElementsByClassName("app-body").item(0);
    if (!portalRoot) return null;

    if (!isOpen) return null;

    const handleOverlayClick = () => {
        const popupId = popupIdRef.current!;
        const isTopmost = popupStack[popupStack.length - 1] === popupId;

        if (isTopmost) {
            onClose();
        }
    };

    return createPortal(
        <div className="popup-overlay" onClick={handleOverlayClick}>
            <div className="popup-card" onClick={(e) => e.stopPropagation()}>
                {children}
            </div>
        </div>,
        portalRoot
    );
};

export default PopupWrapper;