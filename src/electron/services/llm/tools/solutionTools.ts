import {tool} from "langchain";
import * as z from "zod";
import {Solution} from "../../../contextHandler/solution.js";
import {CommandSet} from "../../../contextHandler/commandSet.js";
import {SolutionKeeper} from "../solutionKeeper.js";

export const setSolution = tool(
    async ({solution}) => {
        const solutionKeeper = SolutionKeeper.getInstance();
        const commandSets = solution.map(({commandSet}) => {
            return new CommandSet(commandSet.relevantDeviceId, commandSet.command);
        });
        const solutionObj = new Solution(commandSets);
        solutionKeeper.setSolution(solutionObj);
    },
    {
        name: "set_solution",
        description: "If your answer contains solution to the problem which is possible to deterministically represent as set of commands you must call this tool. Else clarify details from user so that such deterministic solution would exist",
        schema: z.object({
            solution: z.array(
                z.object({
                    commandSet: z.object({
                        relevantDeviceId: z.string(),
                        command: z.string(),
                    }),
                })
            ),
        }),
    },
);