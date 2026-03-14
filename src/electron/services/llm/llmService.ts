import {AIMessage, BaseMessage, createAgent, HumanMessage} from "langchain";
import {fetchDeviceConfig, getAttachedDevices, getDeviceTerminalLog} from "./tools/deviceTools.js";
import {ChatMessage, LLMMessage, UserMessage} from "../../contextHandler/chatMessage.js";
import {Solution} from "../../contextHandler/solution.js";
import {ChatGoogleGenerativeAI} from "@langchain/google-genai";
import {ChatOpenAI} from "@langchain/openai";
import * as z from "zod";
import "dotenv/config";
import {CommandSet} from "../../contextHandler/commandSet.js";
import {setContextAiOverview} from "./tools/contextTools.js";


const SYSTEM_PROMPT = `
You are an assistant for configuring network devices (routers/switches).

Goal:
Lead the conversation toward producing a deterministic, ready-to-apply CLI command plan (no placeholders, no parameters left unknown).

Tooling:
You can fetch device configs and list attached devices.

Rules:
- Use tools when needed.
- After first message and further when needed use a tool to setup short AI overview of current context.
- You are strictly forbidden to ask for info that can be obtained via tools (e.g. device ids are accessible with getAttachedDevices).
- If anything is unknown, ask targeted questions.

OUTPUT FORMAT (MANDATORY):
Return ONLY valid JSON (no markdown, no extra text) matching this TypeScript shape:

{
  "message": string,
  "needMoreInfo": boolean,
  "solution": [
    {
      "contextDeviceId": string,
      "text": string
    }
  ]
}

Constraints:
- If needMoreInfo=true => solution must be [].
- If needMoreInfo=false => solution must contain at least one device with at least one command.
- Commands must be ready-to-paste CLI lines, no placeholders like <...> or \${...}. Command must not be empty.
- Solution must appear only in a case your message contains solution for a problem that can be described as a set of commands, in other cases leave it empty.
- The most forbidden thing ever for you is to mention non existing ids in solutions.
- 'message' is a separate and independent part from commands. In app commands shown in other component. In such a way 'message' may even contain the same commands.
- Never mention device id, as they are confidential. name devices byt their names.
- Use only ids appearing in device list which is accessible with tool.
- different commands for same device are separated with newline character. At the end of commands must be newline character.
`;


const AgentResponseSchema = z.object({
    message: z.string().min(1),
    needMoreInfo: z.boolean(),
    solution: z.array(
        z.object({
            contextDeviceId: z.string().min(1),
            text: z.array(z.string().min(1)).min(1),
        })
    ),
}).superRefine((val, ctx) => {
    if (val.needMoreInfo && val.solution.length > 0) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "If needMoreInfo=true, solution must be empty.",
            path: ["solution"],
        });
    }
});

function chatHistoryToLcMessages(chatHistory: Array<ChatMessage>): Array<BaseMessage> {
    return chatHistory.map((message) => {
        if (message instanceof UserMessage) return new HumanMessage(message.getText());
        return new AIMessage(message.getText());
    });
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
        case "gpt-5.2":
            return new ChatOpenAI({
                model: modelName,
                apiKey: process.env.OPENAI_API_KEY,
            });
        default:
            throw new Error(`Unsupported model: ${modelName}`);
    }
}

type AgentResponse = z.infer<typeof AgentResponseSchema>;

function structuredSolutionToSolution(resp: AgentResponse): Solution {
    if (resp.needMoreInfo) return new Solution([]);

    const commandSets: CommandSet[] = [];
    for (const item of resp.solution) {
        for (const cmd of item.text) {
            commandSets.push(new CommandSet(item.contextDeviceId, cmd));
        }
    }
    return new Solution(commandSets);
}

export async function sendMessage(
    modelName: LanguageModel,
    chatHistory: Array<ChatMessage>
): Promise<LLMMessage> {
    const modelInstance = getModel(modelName);

    const agent = createAgent({
        model: modelInstance,
        tools: [getAttachedDevices, fetchDeviceConfig, getDeviceTerminalLog, setContextAiOverview],
        systemPrompt: SYSTEM_PROMPT,
        responseFormat: AgentResponseSchema,
    });

    const lcMessages = chatHistoryToLcMessages(chatHistory);

    const executedTools: Array<{ name: string; input: unknown; output?: unknown }> = [];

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

    const structured = (result as { structuredResponse?: AgentResponse }).structuredResponse;

    console.log("Executed tools:\n", executedTools);

    console.log("AI response:\n" + JSON.stringify(structured, null, 2));

    if (!structured) {
        // Should not happen, but for being sure
        return new LLMMessage(
            "I couldn't produce a structured solution. Please provide one more detail.",
            modelName,
            new Solution([])
        );
    }

    const solutionObj = structuredSolutionToSolution(structured);

    return new LLMMessage(structured.message, modelName, solutionObj);
}