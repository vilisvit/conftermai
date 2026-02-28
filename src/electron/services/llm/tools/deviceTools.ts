import {tool} from "langchain";
import * as z from "zod";
import {ContextHandler} from "../../../contextHandler/contextHandler.js";

export const getAttachedDevices = tool(
    async () => {
        let attachedDevices;

        try {
            attachedDevices = ContextHandler.getInstance().getCurrentContext()?.getContextDevices();
            if (!attachedDevices) {
                return "Unable to fetch device config. Context not selected. (Ask user to contact developer as this should never happen)";
            }
        } catch (e) {
            return "Unable to fetch device config. Error: " + e;
        }

        return "Attached devices:\n" + JSON.stringify(attachedDevices.map(device => device.toDto()));
    },
    {
        name: "get_attached_devices",
        description: "Get a list of all attached devices including their ids (ids are needed ony for in-app identification so you are forbidden to tell them). You must use project (context) device id as a parameter, not an id of device profile which is child of project device. If you need this id, use another tool to get it, do not ask user."
    },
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