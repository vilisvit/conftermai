import {AIMessage, BaseMessage, createAgent, HumanMessage} from "langchain";
import {fetchDeviceConfig} from "./tools/deviceTools.js";
import {ChatMessage, LLMMessage, UserMessage} from "../../contextHandler/chatMessage.js";
import {Solution} from "../../contextHandler/solution.js";
import {setSolution} from "./tools/solutionTools.js";
import {SolutionKeeper} from "./solutionKeeper.js";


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

export async function sendMessage(
    message: string,
    model: LanguageModel,
    chatHistory: Array<ChatMessage>
): Promise<LLMMessage> {
    const agent = createAgent({
        model,
        tools: [fetchDeviceConfig, setSolution],
    });

    chatHistory.push(new UserMessage(message));

    const lcMessages = chatHistoryToLcMessages(chatHistory);

    const result = await agent.invoke({
        messages: lcMessages,
    });

    const textOutput = extractAssistantText(result);

    // TODO make up solution extraction logic
    // (?) force LLM to send every message in form {message: string, solution: {[{forDeviceWithId: string, commandText: string}, ...]}}
    // **Let's try this** (?) A tool that pushes solution into a stack and when message is ready we fetch the last element from this stack and this should be our solution

    const solution = SolutionKeeper.getInstance().getSolution();

    return new LLMMessage(textOutput, model, solution || new Solution([]));
}