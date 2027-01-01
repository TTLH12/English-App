// Supabase Edge Function stub: ai-roleplay
// Deploy with: supabase functions deploy ai-roleplay
// Set secret:  supabase secrets set GEMINI_API_KEY=your_key_here
//
// Keeps API keys strictly server-side and returns natural, concise feedback
// without sounding robotic.

export interface RoleplayRequest {
  scenarioTitle: string;
  level: string;
  userMessage: string;
  history: Array<{ role: 'user' | 'partner'; text: string }>;
}

export interface RoleplayResponse {
  reply: string;
  naturalAlternative: string | null;
  vietnameseNote: string;
  followUpHint: string;
}

// Reference handler (Deno runtime when deployed on Supabase)
export async function handleRoleplay(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      },
    });
  }

  try {
    const body = (await req.json()) as RoleplayRequest;
    const apiKey = (globalThis as { Deno?: { env: { get: (k: string) => string | undefined } } })
      .Deno?.env.get('GEMINI_API_KEY');

    if (!apiKey) {
      return new Response(
        JSON.stringify({
          error: 'GEMINI_API_KEY is not configured on the server.',
        }),
        { status: 503, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const prompt = [
      `You are a friendly everyday conversation partner (NOT an AI assistant).`,
      `Scenario: ${body.scenarioTitle}. Learner CEFR level: ${body.level}.`,
      `Reply naturally in 1-2 short sentences. Only suggest a more natural phrasing if helpful.`,
      `Learner said: "${body.userMessage}"`,
      `Return valid JSON with keys: reply, naturalAlternative, vietnameseNote, followUpHint.`,
    ].join('\n');

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      }
    );

    if (res.status === 429) {
      return new Response(JSON.stringify({ error: 'Đã đạt giới hạn lượt luyện hôm nay.' }), {
        status: 429,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';
    return new Response(text, {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
