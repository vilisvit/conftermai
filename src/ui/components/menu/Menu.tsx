import "./Menu.css";
import {useAppContext} from "../../api/AppProvider.tsx";
import {IconClose} from "../icons/IconClose.tsx";
import {DropdownMenu} from "../primitives/DropdownMenu.tsx";
import {IconChevronDown} from "../icons/IconChevronDown.tsx";
import {IconChevronUp} from "../icons/IconChevronUp.tsx";
import {IconDiamond} from "../icons/IconDiamond.tsx";

function Menu() {
    const appContext = useAppContext();

    return (
        <div className="menu-bar">
            <div className="menu-buttons">
                <DropdownMenu
                    button={({toggle}) => (
                        <button
                            className="glass-button header"
                            onClick={toggle}
                            type="button"
                            style={{WebkitAppRegion: "no-drag"} as any}
                        >
                            Project
                        </button>
                    )}
                    items={[
                        {label: "Go back", onClick: () => appContext.closeCurrentProject()},
                    ]}
                />

                <button className="glass-button header" onClick={() => {
                }}>
                    Edit
                </button>
            </div>
            <div className="window-buttons">
                <button className="glass-button-round header window-button" onClick={() => {
                    window.electronAPI.windowMinimize();
                }}>
                    <IconChevronDown/>
                </button>
                <button className="glass-button-round header window-button" onClick={() => {
                    window.electronAPI.windowToggleMaximize();
                }}>
                    {appContext.windowMaximized ? <IconDiamond/> : <IconChevronUp/>}
                </button>
                <button className="glass-button-round header window-button" onClick={() => {
                    window.electronAPI.windowClose();
                }}>
                    <IconClose/>
                </button>
            </div>
        </div>
    );
}

export default Menu;