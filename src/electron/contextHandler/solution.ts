import {CommandSet} from "./commandSet.js";

export class Solution {
    private commandSets: Array<CommandSet>;

    public constructor(commandSets: Array<CommandSet>) {
        this.commandSets = commandSets;
    }

    public toDto(): Array<CommandsSetDto> {
        return this.commandSets.map(commandSet => commandSet.toDto());
    }

}