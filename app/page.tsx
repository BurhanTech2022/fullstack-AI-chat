'use client';

import { useState } from 'react';

export default function Home() {
  const [response, setResponse] = useState('');
  const [prompt, setprompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const generateText = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErr(null);
    setIsLoading(true);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      // If the API returns 405, show it clearly
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(`HTTP ${res.status}: ${msg || res.statusText}`);
      }

      const data = await res.json(); // expecting { text: "..." }
      setResponse(data.text ?? '');
      setprompt('')
    } catch (error: any) {
      console.log(error);
      setErr(error?.message || 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-2xl bg-white shadow-lg rounded-2xl p-8">
        <h1 className="text-2xl font-semibold text-center mb-6">
          Basic Text Generation
        </h1>

        <form onSubmit={generateText} className="space-y-4">
          <textarea
            rows={6}
            value={prompt}
            onChange={(e) => setprompt(e.target.value)}
            placeholder="Write your query here..."
            className="w-full resize-none rounded-lg border border-gray-300 p-4 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"
          />

          <button
            type="submit"
            disabled={isLoading || !prompt.trim()}
            className="w-full rounded-lg bg-rose-500 py-2.5 text-white font-medium hover:bg-rose-600 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {isLoading ? 'Generating...' : 'Generate'}
          </button>

          {err && <p className="text-sm text-red-500">{err}</p>}
        </form>

        {response && (
          <div className="mt-6 rounded-lg border bg-gray-50 p-4 text-sm whitespace-pre-wrap">
            {response}
          </div>
        )}
      </div>
    </div>
  );
}
