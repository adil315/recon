export class FreeLlmClient {
    static resolveProvider() {
        // Option 1: Groq Cloud (Free API Key - console.groq.com)
        if (process.env.GROQ_API_KEY) {
            return {
                name: "Groq (Llama-3.3-70B)",
                endpoint: "https://api.groq.com/openai/v1/chat/completions",
                apiKey: process.env.GROQ_API_KEY,
                model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
            };
        }
        // Option 2: Google Gemini AI Studio (Free API Key - aistudio.google.com)
        if (process.env.GEMINI_API_KEY) {
            return {
                name: "Google Gemini Flash (Free Tier)",
                endpoint: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
                apiKey: process.env.GEMINI_API_KEY,
                model: process.env.GEMINI_MODEL || "gemini-2.0-flash",
            };
        }
        // Option 3: Local Ollama (100% Free & Offline - ollama.com)
        if (process.env.USE_OLLAMA === "true") {
            return {
                name: "Local Ollama",
                endpoint: process.env.OLLAMA_ENDPOINT || "http://localhost:11434/v1/chat/completions",
                apiKey: "ollama", // Ollama ignores the key but expects a header
                model: process.env.OLLAMA_MODEL || "llama3.2",
            };
        }
        return null;
    }
    static async generate(req) {
        const provider = this.resolveProvider();
        if (!provider) {
            return null; // Signals caller to use deterministic fallback
        }
        try {
            const response = await fetch(provider.endpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${provider.apiKey}`,
                },
                body: JSON.stringify({
                    model: provider.model,
                    temperature: req.temperature ?? 0.3,
                    messages: [
                        { role: "system", content: req.systemPrompt },
                        { role: "user", content: req.userPrompt },
                    ],
                }),
            });
            if (!response.ok) {
                const errText = await response.text();
                console.error(`[Recon LLM Error - ${provider.name}]: ${response.status} ${errText}`);
                return null;
            }
            const data = (await response.json());
            return data.choices?.[0]?.message?.content?.trim() || null;
        }
        catch (err) {
            console.error(`[Recon LLM Connection Failed - ${provider.name}]:`, err);
            return null;
        }
    }
}
