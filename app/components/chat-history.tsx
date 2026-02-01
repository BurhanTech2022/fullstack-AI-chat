"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { UIMessage } from "ai";

type Props = {
  messages?: UIMessage[];
  conversationTitle?: string;
  conversationId: string;   //
};

export default function ChatHistory({
  messages = [],
  conversationTitle,
  conversationId,
}: Props) {
  const [histor, setHistory] = useState(false);
  const router = useRouter();

  return (
    <div>
      <button
        onClick={() => setHistory(!histor)}
        className="fixed top-4 left-4 z-50 bg-gray-600 
        text-white px-3 py-2 rounded-4xl shadow-md 
        mt-20 cursor-pointer w-9 h-8"
      >
        ☰
        
      </button>

      <aside
        className={`fixed top-0 left-0 h-screen w-[16%] max-w-xs 
        bg-gray-white border-r border-gray-400 rounded-r-sm shadow-xl
        transition-transform duration-300 z-40 mt-20
        ${histor ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="p-4">
          <h2 className="text-lg font-semibold mb-4">{conversationTitle}</h2>

          <ul className="flex flex-col space-y-3">
            {messages
              .filter((msg) => msg.role === "user")
              .map((msg) => {
                const text =
                  msg.parts.find((p) => p.type === "text")?.text || "";

                return (
                  <li
                    key={msg.id}
                    onClick={() => router.push(`/chat/${conversationId}`)}
                    className="p-2 rounded-md bg-white shadow-sm text-sm truncate cursor-pointer hover:bg-gray-100"
                  >
                    {text}
                  </li>
                );
              })}
          </ul>
        </div>
      </aside>
    </div>
  );
}
