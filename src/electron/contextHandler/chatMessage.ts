import {randomUUID} from "node:crypto";
import {Solution} from "./solution.js";

export abstract class ChatMessage {
    protected readonly id: string;
    protected text: string;

    protected constructor(text: string, id?: string) {
        this.id = id ?? randomUUID();
        this.text = text;
    }

    public abstract toDto(): ChatMessageDto;

    public getId() {
        return this.id;
    }

    public getText() {
        return this.text;
    }
}

export class UserMessage extends ChatMessage {
    public constructor(text: string, id?: string) {
        super(text, id);
    }

    public toDto(): ChatMessageDto {
        return {
            id: this.id,
            type: "userMessage",
            text: this.text
        }
    }
}

export class LLMMessage extends ChatMessage {
    private solution: Solution;
    private languageModel: LanguageModel;

    public constructor(text: string, languageModel: LanguageModel, solution: Solution, id?: string) {
        super(text, id);
        this.solution = solution;
        this.languageModel = languageModel;
    }

    public toDto(): ChatMessageDto {
        return {
            id: this.id,
            type: "LLMMessage",
            languageModel: this.languageModel,
            text: this.text,
            solution: this.solution.toDto()
        }
    }

    public getSolution() {
        return this.solution;
    }

    public getLanguageModel() {
        return this.languageModel;
    }
}