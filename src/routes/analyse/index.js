import Anthropic from 'anthropic';

export const analyse = async (req, res) => {

    // 1. Appel de la route /analyze 
    // 2. Données de la game en body.json
    // 3. Création du client anthropic
    // 4. Si pas de client renvoyer un erreur
    // 5. Tentative d'appel à l'API Anthropic w/ prompt custom 
    // 6. Retour de l'API avec analyse de la partie à enregistrer dans supabase

    const prompt = "Make me become like Faker please"

    const body = req.body || null;

    const client = new Anthropic({
        apiKey: process.env["ANTHROPIC_API_KEY"]
    });

    if (!client) throw new Error;
    if (!body) throw new Error;

    const computedInput = prompt + body;

    try {
        const message = await client.messages.create({
            max_tokens: 1024,
            messages: [{ role: "user", content: computedInput }],
            model: "claude-opus-4-6"
        });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
}