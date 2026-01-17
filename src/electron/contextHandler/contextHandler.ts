import {Context} from "./context.js";

export class ContextHandler {
    private currentContext: Context;

    public constructor(context: Context) {
        this.currentContext = context;
    }
}
