import {randomUUID} from "node:crypto";
import {Solution} from "./solution.js";

export abstract class ChatMessage {
    protected readonly id: string;
    protected text: string;

    protected constructor(text: string) {
        this.id = randomUUID();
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
    public constructor(text: string) {
        super(text);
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

    public constructor(text: string, solution: Solution) {
        super(text);
        this.solution = solution;
    }

    public toDto(): ChatMessageDto {
        return {
            id: this.id,
            type: "LLMMessage",
            text: this.text,
            solution: this.solution.toDto()
        }
    }

    public getSolution() {
        return this.solution;
    }
}