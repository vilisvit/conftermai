import './Switch.css'
import React from "react";

type SwitchProps = {
    checked: boolean;
    onChange: (checked: boolean) => void;
};

const Switch: React.FC<SwitchProps> = ({checked, onChange}) => {
    return (
        <div
            className={"switch" + " " + "switch" + (checked ? "-on" : "-off")}
            onClick={() => {
                onChange(!checked);
            }}>
            <div className={"switch-circle" + " " + "switch-circle" + (checked ? "-on" : "-off")}/>
        </div>
    );
};

export default Switch;
