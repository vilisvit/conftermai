import {ChatMessage, LLMMessage, UserMessage} from "./chatMessage.js";
import {llmService} from "../services/llm/llmService.js";

export class ChatError extends Error {
}

export class Chat {
    private languageModel: LanguageModel | null;
    private history: Array<ChatMessage>;

    public constructor();
    public constructor(languageModel: LanguageModel | null, history: Array<ChatMessage>);

    public constructor(languageModel?: LanguageModel | null, history?: Array<ChatMessage>) {
        this.languageModel = languageModel ?? llmService.getAvailableModels().at(0) ?? null;
        this.history = history ?? [];
    }

    public async sendMessage(message: string): Promise<LLMMessage> {
        this.history.push(new UserMessage(message));
        if (this.languageModel === null) {
            throw new Error("No language model selected");
        }
        const aiMessage = await llmService.sendMessage(this.languageModel, this.history);
        this.history.push(aiMessage);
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

    public setLanguageModel(languageModel: LanguageModel | null) {
        this.languageModel = languageModel;
    }

    public getHistory() {
        return this.history;
    }

    public getSelectedLanguageModel() {
        return this.languageModel;
    }
}
