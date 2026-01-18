import {tool} from "langchain";
import * as z from "zod";
import {ContextHandler} from "../../../contextHandler/contextHandler.js";

export const fetchDeviceConfig = tool(
    async ({deviceId}) => {
        let config;

        try {
            config = await ContextHandler.getInstance().fetchDeviceConfig(deviceId);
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