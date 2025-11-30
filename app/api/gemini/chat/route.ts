import { NextResponse } from 'next/server';

type Message = {
  role: 'user' | 'assistant' | 'system';
  content: string;
};

export async function POST(request: Request) {
  const body = await request.json();
  const { messages, promptPrimer, modeId } = body as {
    messages: Message[];
    promptPrimer?: string;
    modeId?: string;
  };

  if (!Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json({ error: 'Missing messages.' }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          'GEMINI_API_KEY env var is not configured. Set it in Vercel or your local environment.'
      },
      { status: 500 }
    );
  }

  const systemPrompt = promptPrimer
    ? [
        {
          role: 'user',
          parts: [
            {
              text: `Persona blueprint (${modeId ?? 'custom'}): ${promptPrimer}`
            }
          ]
        }
      ]
    : [];

  const promptMessages = messages.map((message) => ({
    role: message.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: message.content }]
  }));

  const payload = {
    contents: [...systemPrompt, ...promptMessages]
  };

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro-latest:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        { error: `Gemini API error (${response.status}): ${errorText}` },
        { status: response.status }
      );
    }

    const data = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text =
      data.candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('\n').trim() ??
      'No response generated.';

    return NextResponse.json({ text });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unexpected error' },
      { status: 500 }
    );
  }
}
