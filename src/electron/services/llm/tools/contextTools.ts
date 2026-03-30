import {tool} from "langchain";
import * as z from "zod";
import {ContextHandler} from "../../../contextHandler/contextHandler.js";

export const setContextAiOverview = tool(
    async ({aiOverview}) => {

        try {
            ContextHandler.getInstance().setAiOverviewForCurrentContext(aiOverview);
        } catch (e) {
            return `error occurred: ${e}`;
        }

        return (
            "success"
        );
    },
    {
        name: "set_context_ai_overview",
        description:
            "After first message and further when needed use a tool to setup short AI overview (summary) of current context (1 sentence in most cases). Write it as an objective context summary, not as a restatement of the user’s request. Never write “User wants”, “User needs”, “The user is asking”, “We need to”, or other meta-instructions about the conversation. Highlight task being solved in this context, not details about devices.",
        schema: z.object({
            aiOverview: z.string(),
        }),
    }
);