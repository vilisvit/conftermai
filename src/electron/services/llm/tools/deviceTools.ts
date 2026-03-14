import {tool} from "langchain";
import * as z from "zod";
import {ContextHandler} from "../../../contextHandler/contextHandler.js";

const MAX_LOG_LENGTH = 5000;

export const getAttachedDevices = tool(
    async (_args: {}) => {
        let attachedDevices;

        try {
            attachedDevices =
                ContextHandler.getInstance()
                    .getCurrentContext()
                    ?.getContextDevices();

            if (!attachedDevices) {
                return "Unable to fetch attached devices. Context not selected.";
            }
        } catch (e) {
            return "Unable to fetch attached devices. Error: " + String(e);
        }

        return (
            "Attached devices:\n" +
            JSON.stringify(attachedDevices.map((d) => d.toDto()), null, 2)
        );
    },
    {
        name: "get_attached_devices",
        description:
            "Get a list of all attached devices including their ids (ids are needed only for in-app identification so you are forbidden to tell them). You must use project (context) device id as a parameter, not an id of device profile which is child of project device. If you need this id, use another tool to get it, do not ask user.",
        schema: z.object({}),
    }
);

export const fetchDeviceConfig = tool(
    async ({deviceId}) => {
        let config;

        try {
            config = await ContextHandler.getInstance().fetchContextDeviceConfig(deviceId);
        } catch (e) {
            return "Unable to fetch device config. Error: " + e;
        }

        return `Config for device with id ${deviceId}:\n${config}!`
    },
    {
        name: "fetch_device_config",
        description: "Fetch config for a device with given id",
        schema: z.object({
            deviceId: z.string(),
        }),
    },
);

export const getDeviceTerminalLog = tool(
    async ({deviceId}) => {
        const device = ContextHandler.getInstance()
            .getContextDevices()
            .find(contextDevice => contextDevice.getId() === deviceId);

        if (!device) {
            return `Device with id ${deviceId} not found.`;
        }

        const fullLog = await device.getLogRendered() ?? "";

        const trimmedLog =
            fullLog.length > MAX_LOG_LENGTH
                ? `...[log truncated, showing last ${MAX_LOG_LENGTH} characters]\n${fullLog.slice(-MAX_LOG_LENGTH)}`
                : fullLog;

        return `Terminal log for device ${deviceId}:\n${trimmedLog}`;
    },
    {
        name: "get_device_terminal_log",
        description: "Get log (history) of configuration terminal from the current session and previous ones, from the time current context (project) created",
        schema: z.object({
            deviceId: z.string(),
        }),
    },
);