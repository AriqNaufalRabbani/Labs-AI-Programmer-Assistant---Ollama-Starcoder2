import { Ollama } from "ollama";

export async function POST(req) {
  const { prompt } = await req.json();
  const ollama = new Ollama({ host: "http://localhost:11434" });

  const stream = await ollama.chat({
    model: "starcoder2:latest",
    messages: [{ role: "user", content: prompt }],
    stream: true,
  });

  const encoder = new TextEncoder();

  return new Response(
    new ReadableStream({
      async start(controller) {
        for await (const chunk of stream) {
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify(chunk)}\n\n`
            )
          );
        }
        controller.close();
      },
    }),
    {
      headers: {
        "Content-Type": "text/event-stream",
        Connection: "keep-alive",
        "Cache-Control": "no-cache, no-transform",
      },
    }
  );
}
