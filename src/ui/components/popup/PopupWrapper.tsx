import React, {useEffect} from "react";
import {createPortal} from "react-dom";
import "./PopupWrapper.css";

type PopupWrapperProps = {
    isOpen: boolean;
    onClose: () => void;
    children: React.ReactNode;
};

const PopupWrapper: React.FC<PopupWrapperProps> = ({isOpen, onClose, children}) => {

    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                onClose();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, onClose]);

    const portalRoot = document.getElementsByClassName("app-body").item(0);
    if (!portalRoot) return null;

    if (!isOpen) return null;

    return createPortal(
        <div className="popup-overlay" onClick={onClose}>
            <div className="popup-card" onClick={(e) => e.stopPropagation()}>
                {children}
            </div>
        </div>,
        portalRoot
    );
};

export default PopupWrapper;