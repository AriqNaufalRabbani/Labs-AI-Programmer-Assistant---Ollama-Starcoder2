"use client";
import { useState } from "react";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");

  const handleSubmit = async () => {
    setResponse("⏳ Menunggu respons...");

    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    });

    if (!res.body) {
      setResponse("❌ Tidak bisa membaca stream");
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let fullText = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });

      // Ambil hanya baris "data:" lalu parse JSON-nya
      const lines = chunk.split("\n");
      for (let line of lines) {
        if (line.startsWith("data: ")) {
          try {
            const json = JSON.parse(line.replace("data: ", ""));
            const token = json?.message?.content || "";

            fullText += token;
            setResponse(fullText);
          } catch (err) {
            // kadang chunk setengah -> skip
          }
        }
      }
    }
  };

  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-4 bg-gray-900 text-white">
      <h1 className="text-2xl mb-4">🧠 AI Programmer Assistant</h1>

      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="Tulis prompt..."
        className="w-full max-w-xl h-32 p-2 rounded bg-gray-800 text-white"
      />

      <button
        onClick={handleSubmit}
        className="mt-4 px-4 py-2 bg-blue-600 rounded hover:bg-blue-700"
      >
        Kirim ke AI
      </button>

      <pre className="mt-6 w-full max-w-xl bg-gray-800 p-3 rounded overflow-auto text-sm whitespace-pre-wrap">
        {response || "Menunggu respons..."}
      </pre>
    </main>
  );
}
