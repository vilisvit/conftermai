import "./Menu.css"

function Menu() {
    return (
        <div className="menu-bar">
            <div className="menu-buttons">
                <button className="glass-button" onClick={() => {

                }}>
                    Project
                </button>
                <button className="glass-button" onClick={() => {

                }}>
                    Edit
                </button>
            </div>
            <div className="window-buttons">
                <button className="glass-button-round window-button" onClick={() => {
                    window.electronAPI.windowMinimize();
                }}>
                    {/*icon*/}
                </button>
                <button className="glass-button-round window-button" onClick={() => {
                    window.electronAPI.windowMaximize();
                }}>
                    {/*icon*/}
                </button>
                <button className="glass-button-round window-button" onClick={() => {
                    window.electronAPI.windowClose();
                }}>
                    {/*icon*/}
                </button>
            </div>
        </div>
    )
}

export default Menu
