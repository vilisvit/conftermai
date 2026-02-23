import {ChatMessage, LLMMessage, UserMessage} from "./chatMessage.js";
import {sendMessage} from "../services/llm/llmService.js";

export class ChatError extends Error {
}

export class Chat {
    private languageModel: LanguageModel;
    private history: Array<ChatMessage>;

    public constructor();
    public constructor(languageModel: LanguageModel, history: Array<ChatMessage>);

    public constructor(languageModel: LanguageModel = "gemini-2.5-flash" as LanguageModel, history: Array<ChatMessage> = []) {
        this.languageModel = languageModel;
        this.history = history;
    }

    public async sendMessage(message: string): Promise<LLMMessage> {
        this.history.push(new UserMessage(message));
        const aiMessage = await sendMessage(this.languageModel, this.history);
        this.history.push(aiMessage);
        console.log(this.history);
        return aiMessage;
    }

    public getMessageById(id: string): ChatMessage {
        const message = this.history.find(message => message.getId() === id);
        if (!message) {
            throw new ChatError(`Message not found`);
        }
        return message;
    }

    public toDto(): ChatDto {
        return {
            languageModel: this.languageModel,
            history: this.history.map((chatMessage) => chatMessage.toDto()),
        }
    }

    public setLanguageModel(languageModel: LanguageModel) {
        this.languageModel = languageModel;
    }
}
