export const languageModels: Map<ModelProvider, Array<LanguageModel>> = new Map([
    ["openai", ["gpt-4o-mini", "gpt-5.2"]],
    ["google", ["gemini-2.5-flash"]],
]);

export function getProviderByModel(languageModel: LanguageModel): ModelProvider {
    for (const [provider, models] of languageModels.entries()) {
        if (models.includes(languageModel)) {
            return provider;
        }
    }

    throw new Error(`Provider not found for model: ${languageModel}`);
}