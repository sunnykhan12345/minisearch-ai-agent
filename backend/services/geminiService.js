const DEFAULT_GEMINI_MODELS = [
  process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
];
const DEFAULT_GROQ_MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

/**
 * Generates an AI answer using Gemini (GEMINI_API_KEY) first—with automatic
 * fallback across fast Gemini models on transient 429/503 spikes—or falls
 * back to Groq (GROQ_API_KEY) if configured.
 */
export async function generateWithGemini({
  systemInstruction,
  prompt,
  jsonMode = false,
  temperature = 0.2,
}) {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const groqKey = process.env.GROQ_API_KEY?.trim();

  if (geminiKey) {
    let lastResult = null;
    const modelsToTry = [...new Set(DEFAULT_GEMINI_MODELS)];

    for (const model of modelsToTry) {
      lastResult = await callGeminiRest({
        apiKey: geminiKey,
        model,
        systemInstruction,
        prompt,
        jsonMode,
        temperature,
      });

      if (lastResult.available) {
        return lastResult;
      }

      // Retry next fallback model only on transient demand/rate-limit errors.
      const isTransient =
        lastResult.status === 429 ||
        lastResult.status === 503 ||
        /high demand|rate limit|quota/i.test(lastResult.reason || '');
      if (!isTransient) {
        break;
      }
    }

    if (!groqKey) {
      return lastResult;
    }
  }

  if (groqKey) {
    return callGroqRest({
      apiKey: groqKey,
      systemInstruction,
      prompt,
      jsonMode,
      temperature,
    });
  }

  return {
    available: false,
    provider: null,
    text: '',
    parsed: null,
    reason: 'Add GEMINI_API_KEY or GROQ_API_KEY in backend/.env to enable AI answers.',
  };
}

async function callGeminiRest({
  apiKey,
  model,
  systemInstruction,
  prompt,
  jsonMode,
  temperature,
}) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const body = {
    systemInstruction: systemInstruction
      ? { parts: [{ text: systemInstruction }] }
      : undefined,
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature,
      ...(jsonMode ? { responseMimeType: 'application/json' } : {}),
    },
  };

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        available: false,
        provider: 'gemini',
        status: response.status,
        text: '',
        parsed: null,
        reason: data.error?.message || `Gemini API error (${response.status}).`,
      };
    }

    const text =
      data.candidates?.[0]?.content?.parts
        ?.map((part) => part.text || '')
        .join('')
        .trim() || '';

    if (!text) {
      return {
        available: false,
        provider: 'gemini',
        status: response.status,
        text: '',
        parsed: null,
        reason: 'Gemini returned an empty response.',
      };
    }

    return parseAIOutput(text, jsonMode, 'gemini');
  } catch (err) {
    return {
      available: false,
      provider: 'gemini',
      status: 0,
      text: '',
      parsed: null,
      reason: `Gemini request failed: ${err.message}`,
    };
  }
}

async function callGroqRest({
  apiKey,
  systemInstruction,
  prompt,
  jsonMode,
  temperature,
}) {
  const model = process.env.GROQ_MODEL?.trim() || DEFAULT_GROQ_MODEL;

  const messages = [];
  if (systemInstruction) {
    messages.push({ role: 'system', content: systemInstruction });
  }
  messages.push({ role: 'user', content: prompt });

  const body = {
    model,
    messages,
    temperature,
    ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
  };

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        available: false,
        provider: 'groq',
        status: response.status,
        text: '',
        parsed: null,
        reason: data.error?.message || `Groq API error (${response.status}).`,
      };
    }

    const text = data.choices?.[0]?.message?.content?.trim() || '';
    if (!text) {
      return {
        available: false,
        provider: 'groq',
        status: response.status,
        text: '',
        parsed: null,
        reason: 'Groq returned an empty response.',
      };
    }

    return parseAIOutput(text, jsonMode, 'groq');
  } catch (err) {
    return {
      available: false,
      provider: 'groq',
      status: 0,
      text: '',
      parsed: null,
      reason: `Groq request failed: ${err.message}`,
    };
  }
}

function parseAIOutput(text, jsonMode, provider) {
  let parsed = null;
  if (jsonMode) {
    try {
      parsed = JSON.parse(text);
    } catch {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          parsed = JSON.parse(jsonMatch[0]);
        } catch {
          parsed = null;
        }
      }
    }
  }

  return {
    available: true,
    provider,
    text,
    parsed,
    reason: null,
  };
}
