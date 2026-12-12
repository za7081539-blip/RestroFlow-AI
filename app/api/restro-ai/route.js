
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Groq API key missing. .env.local mein GROQ_API_KEY add karein." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const messages = Array.isArray(body.messages)
      ? body.messages.slice(-12)
      : [];

    const restaurantData =
      body.restaurantData && typeof body.restaurantData === "object"
        ? body.restaurantData
        : {};

    if (!messages.some((m) => m.role === "user" && typeof m.content === "string")) {
      return NextResponse.json(
        { error: "Apna sawal likhein." },
        { status: 400 }
      );
    }

    const systemText = `You are Restro AI, a helpful restaurant business assistant and general-purpose chatbot.
Reply in the language used by the user (Roman Urdu, Urdu, or English).
For restaurant questions, use ONLY the supplied restaurant data.
If a value is missing, say it is not available.
Never invent sales, orders, stock, or customer facts.
Distinguish paid revenue from pending payments.
You may answer general questions using your general knowledge.

Restaurant data: ${JSON.stringify(restaurantData).slice(0, 18000)}`;

    const chatMessages = [
      { role: "system", content: systemText },
      ...messages
        .filter(
          (m) =>
            ["user", "assistant", "model"].includes(m.role) &&
            typeof m.content === "string"
        )
        .map((m) => ({
          role: m.role === "model" ? "assistant" : m.role,
          content: m.content.slice(0, 5000),
        })),
    ];

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-120b",
          messages: chatMessages,
          temperature: 0.7,
          max_tokens: 1200,
        }),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      console.error("Groq API error:", result?.error?.message || response.status);

      return NextResponse.json(
        { error: result?.error?.message || "Groq API request failed." },
        { status: 502 }
      );
    }

    const answer = result?.choices?.[0]?.message?.content?.trim();

    if (!answer) {
      return NextResponse.json(
        { error: "AI se jawab nahi mila. Dobara try karein." },
        { status: 502 }
      );
    }

    return NextResponse.json({ answer });
  } catch (error) {
    console.error("Restro AI route error:", error);

    return NextResponse.json(
      { error: "Request process nahi ho saki. Dobara try karein." },
      { status: 500 }
    );
  }
}
