import {CommandSet} from "./commandSet.js";

export class SolutionError extends Error {
}

export class Solution {
    private commandSets: Array<CommandSet>;

    public constructor(commandSets: Array<CommandSet>) {
        this.commandSets = commandSets;
    }

    public toDto(): Array<CommandsSetDto> {
        return this.commandSets.map(commandSet => commandSet.toDto());
    }

    public getCommandSet(commandSetId: string): CommandSet {
        const commandSet = this.commandSets.find(commandSet => commandSet.getId() === commandSetId);
        if (!commandSet) {
            throw new SolutionError(`Command set with id ${commandSetId} not found`);
        }
        return commandSet;
    }

    public getCommandSets() {
        return this.commandSets;
    }
}