import {AIMessage, BaseMessage, createAgent, HumanMessage} from "langchain";
import {fetchDeviceConfig, getAttachedDevices} from "./tools/deviceTools.js";
import {ChatMessage, LLMMessage, UserMessage} from "../../contextHandler/chatMessage.js";
import {Solution} from "../../contextHandler/solution.js";
import {setSolution} from "./tools/solutionTools.js";
import {SolutionKeeper} from "./solutionKeeper.js";
import {ChatGoogleGenerativeAI} from "@langchain/google-genai";
import {ChatOpenAI} from "@langchain/openai";
import "dotenv/config";


function chatHistoryToLcMessages(chatHistory: Array<ChatMessage>): Array<BaseMessage> {
    return chatHistory.map((message) => {
        if (message instanceof UserMessage) return new HumanMessage(message.getText());
        return new AIMessage(message.getText());
    });
}

// TODO refactor this vibecoded piece of ..
function extractAssistantText(result: unknown): string {
    if (typeof result === "string") return result;

    if (typeof result === "object" && result !== null && "messages" in result) {
        const messages = (result as { messages: Array<BaseMessage> }).messages;
        if (messages.length === 0) return "";

        const last = messages[messages.length - 1];
        const content = (last as { content?: unknown }).content;

        if (typeof content === "string") return content;

        return JSON.stringify(content);
    }

    return JSON.stringify(result);
}

function getModel(modelName: LanguageModel) {
    // TODO: Add caching models
    switch (modelName) {
        case "gemini-2.5-flash":
            return new ChatGoogleGenerativeAI({
                model: modelName,
                apiKey: process.env.GOOGLE_API_KEY,
            });
        case "gpt-4o-mini":
            return new ChatOpenAI({
                model: modelName,
                apiKey: process.env.OPENAI_API_KEY,
            });
        default:
            throw new Error(`Unsupported model: ${modelName}`);
    }
}

export async function sendMessage(
    modelName: LanguageModel,
    chatHistory: Array<ChatMessage>
): Promise<LLMMessage> {

    const modelInstance = getModel(modelName);

    const agent = createAgent({
        model: modelInstance,
        tools: [getAttachedDevices, fetchDeviceConfig, setSolution],
    });

    const lcMessages = chatHistoryToLcMessages(chatHistory);

    const executedTools: Array<{ name: string; input: unknown; output?: unknown }> = [];

    // TODO: add proper error handling for rate limited case
    const result = await agent.invoke(
        {messages: lcMessages},
        {
            callbacks: [
                {
                    handleToolStart(tool, input) {
                        executedTools.push({
                            name: tool?.name ?? "unknown",
                            input,
                        });
                    },
                    handleToolEnd(output) {
                        const last = executedTools[executedTools.length - 1];
                        if (last) last.output = output;
                    },
                    handleToolError(err) {
                        console.error("[TOOL ERROR]", err);
                    },
                },
            ],
        }
    );

    console.log("Executed tools:", executedTools);

    const textOutput = extractAssistantText(result);

    // TODO make up solution extraction logic
    // (?) force LLM to send every message in form {message: string, solution: {[{forDeviceWithId: string, commandText: string}, ...]}}
    // **Let's try this** (?) A tool that pushes solution into a stack and when message is ready we fetch the last element from this stack and this should be our solution

    const solution = SolutionKeeper.getInstance().getSolution();

    return new LLMMessage(textOutput, modelName, solution || new Solution([]));
}