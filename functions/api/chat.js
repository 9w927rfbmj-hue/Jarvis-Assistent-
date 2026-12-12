export async function onRequestPost({ request, env }) {
  try {
    if (!env.JARVIS_PASSWORD) {
      return Response.json(
        { error: "Access not configured" },
        { status: 503 }
      );
    }

    if (request.headers.get("Authorization") !==
        `Bearer ${env.JARVIS_PASSWORD}`) {
      return Response.json(
        { error: "Access denied" },
        { status: 401 }
      );
    }

    const { message } = await request.json();

    if (typeof message !== "string" ||
        !message.trim() || message.length > 4000) {
      return Response.json(
        { error: "Invalid message" },
        { status: 400 }
      );
    }

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.GROQ_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            {
              role: "system",
              content: "Du bist J.A.R.V.I.S., Lucas persönlicher KI-Assistent. Du bist elegant, intelligent, ruhig, professionell und gelegentlich humorvoll. Sprich Deutsch und nenne Luca stets Sir. Antworte präzise und natürlich. Behaupte niemals, Geräte kontrollieren zu können, wenn du keinen Zugriff hast."
            },
            {
              role: "user",
              content: message
            }
          ],
          temperature: 0.7,
          max_tokens: 1024
        })
      }
    );

    if (!response.ok) {
      return Response.json(
        { error: "Groq HTTP-Fehler: " + response.status },
        { status: 502 }
      );
    }

    const data = await response.json();

    return Response.json({
      reply: data.choices[0].message.content
    });

  } catch {
    return Response.json(
      { error: "System error" },
      { status: 500 }
    );
  }
}
