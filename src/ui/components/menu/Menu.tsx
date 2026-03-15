import "./Menu.css";
import {useAppContext} from "../../api/AppProvider.tsx";
import {IconClose} from "../icons/IconClose.tsx";
import {IconChevronDown} from "../icons/IconChevronDown.tsx";
import {IconChevronUp} from "../icons/IconChevronUp.tsx";
import {IconDiamond} from "../icons/IconDiamond.tsx";
import {IconChevronLeft} from "../icons/IconChevronLeft.tsx";
import {IconSettings} from "../icons/IconSettings.tsx";
import {useState} from "react";
import PopupWrapper from "../popup/PopupWrapper.tsx";

type Provider = "openai" | "google";

type ApiKeysState = Record<Provider, string>;

const PROVIDERS: Array<{ provider: Provider; label: string }> = [
    {provider: "openai", label: "OpenAI"},
    {provider: "google", label: "Google"},
];

function Menu() {
    const appContext = useAppContext();
    const [settingsOpened, setSettingsOpened] = useState(false);

    const [apiKeys, setApiKeys] = useState<ApiKeysState>({
        openai: "",
        google: "",
    });

    const handleApiKeyChange = (provider: Provider, value: string) => {
        setApiKeys((prev) => ({
            ...prev,
            [provider]: value,
        }));
    };

    const handleApiKeySave = (provider: Provider) => {
        const value = apiKeys[provider].trim();

        appContext.setApiKey(provider, value);

        setApiKeys((prev) => ({
            ...prev,
            [provider]: "",
        }));
    };

    const hasApiKey = (provider: Provider) => {
        return appContext.apiKeysProviders.includes(provider);
    };

    return (
        <div className="menu-bar">
            <div className="menu-buttons">
                {appContext.projectName !== null && (
                    <button
                        className="glass-button-round header small"
                        onClick={() => {
                            appContext.closeCurrentProject();
                        }}
                    >
                        <IconChevronLeft/>
                    </button>
                )}

                <button
                    className="glass-button-round header small"
                    onClick={() => {
                        setSettingsOpened(true);
                    }}
                >
                    <IconSettings/>
                </button>
            </div>

            <div className="window-buttons">
                <button
                    className="glass-button-round header small"
                    onClick={() => {
                        window.electronAPI.windowMinimize();
                    }}
                >
                    <IconChevronDown/>
                </button>

                <button
                    className="glass-button-round header small"
                    onClick={() => {
                        window.electronAPI.windowToggleMaximize();
                    }}
                >
                    {appContext.windowMaximized ? <IconDiamond/> : <IconChevronUp/>}
                </button>

                <button
                    className="glass-button-round header small"
                    onClick={() => {
                        window.electronAPI.windowClose();
                    }}
                >
                    <IconClose/>
                </button>
            </div>

            <PopupWrapper
                isOpen={settingsOpened}
                onClose={() => setSettingsOpened(false)}
            >
                <div className="popup" style={{width: "729px"}}>
                    <div className="popup-header">
                        <div className="popup-title">Settings</div>
                        <div className="popup-buttons-container">
                            <button
                                className="glass-button-round small"
                                onClick={() => setSettingsOpened(false)}
                            >
                                <IconClose/>
                            </button>
                        </div>
                    </div>

                    <div className="popup-container">
                        <div className="popup-content">
                            <div className="popup-filler"/>

                            <div className="popup-items">
                                <div className="settings-section">
                                    <div className="settings-section-header">
                                        API keys settings
                                    </div>

                                    {PROVIDERS.map(({provider, label}) => (
                                        <div className="settings-item" key={provider}>
                                            <div className="item-name">{label}</div>

                                            <div className="form-input-wrap settings-input">
                                                <input
                                                    className="form-input"
                                                    type="password"
                                                    placeholder="API key"
                                                    value={apiKeys[provider]}
                                                    onChange={(e) =>
                                                        handleApiKeyChange(provider, e.target.value)
                                                    }
                                                />
                                            </div>

                                            <div className="settings-key-status">
                                                {hasApiKey(provider) ? "Saved" : "Not set"}
                                            </div>

                                            <button
                                                className="glass-button api-key-save-button"
                                                onClick={() => handleApiKeySave(provider)}
                                                disabled={!hasApiKey(provider) && apiKeys[provider].length === 0}
                                            >
                                                {apiKeys[provider] === "" && hasApiKey(provider) ? "Erase" : "Save"}
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </PopupWrapper>
        </div>
    );
}

export default Menu;