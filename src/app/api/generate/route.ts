import { NextResponse } from "next/server";
import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const { situation, mood } = body;

    const prompt = `
You are a Bollywood movie writer.

Generate ONLY valid JSON.

Format:

{
  "title": "",
  "tagline": "",
  "characters": [
    {
      "name": "",
      "role": "",
      "description": ""
    }
  ],
  "scenes": [
    {
      "sceneIndex": 1,
      "sceneTitle": "",
      "sceneDescription": "",
      "dialogue": ""
    }
  ]
}

Situation: ${situation}

Mood: ${mood}

Requirements:
- Bollywood style
- Emotional drama
- Cinematic narration
- Funny exaggeration
- Multiple scenes
- Hero vs villain energy
- Dramatic dialogues

Return ONLY JSON.
`;

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],

      model: "meta-llama/llama-4-scout-17b-16e-instruct",
    });

    const rawContent =
      completion.choices[0]?.message?.content || "{}";

    const cleanedContent = rawContent
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    let drama;

    try {
      drama = JSON.parse(cleanedContent);
    } catch (jsonError) {
      console.error("JSON Parse Error:", jsonError);

      console.log("RAW AI RESPONSE:", rawContent);

      return NextResponse.json(
        {
          success: false,
          error: "Invalid AI JSON response",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: drama,
    });
  } catch (error: any) {
    console.error("FULL ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error?.message || "Failed to generate drama",
      },
      { status: 500 }
    );
  }
}