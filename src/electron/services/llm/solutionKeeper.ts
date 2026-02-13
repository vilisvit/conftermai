import {Solution} from "../../contextHandler/solution.js";

// not the best practice but... should work

export class SolutionKeeper {
    private static instance: SolutionKeeper | null = null;

    private solution: Solution | null = null;

    public static getInstance(): SolutionKeeper {
        if (SolutionKeeper.instance === null) {
            SolutionKeeper.instance = new SolutionKeeper();
        }
        return SolutionKeeper.instance;
    }

    public setSolution(solution: Solution) {
        this.solution = solution;
    }

    public getSolution(): Solution | null {
        return this.solution;
    }
}