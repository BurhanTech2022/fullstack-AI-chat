import { db } from "@/db/drizzle";
import { conversation, message } from "@/db/schema";
import { UIMessage } from "ai";
import { eq, asc } from "drizzle-orm";

// LOAD CHAT MESSAGES
export async function loadChat(conversationId: string): Promise<UIMessage[]> {
  const messagesFromDb = await db
    .select()
    .from(message)
    .where(eq(message.conversationId, conversationId))
    .orderBy(asc(message.createdAt)); 

  return messagesFromDb.map((m) => ({
    id: m.id,
    role: m.role as "user" | "assistant",
    parts: [
      {
        type: "text",
        text: m.content,
      },
    ],
  }));
}

//  SAVE CHAT MESSAGES
export async function saveChat({
  chatId,
  messages,
}: {
  chatId: string;
  messages: UIMessage[];
}): Promise<void> {
  //  GET CONVERSATION OWNE
  const cov = await db
    .select({ userId: conversation.userId, title: conversation.title })
    .from(conversation)
    .where(eq(conversation.id, chatId))
    .limit(1);

  if (!cov.length) return;

  const userId = cov[0].userId;
  const existingTitle = cov[0].title;

  //  AVOID DUPLICATE MESSAGES
  const existingMessages = await db
    .select({ id: message.id })
    .from(message)
    .where(eq(message.conversationId, chatId));

  const existingIds = existingMessages.map((m) => m.id);

  const newMessages = messages.filter((msg) => !existingIds.includes(msg.id));

  //  INSERT NEW MESSAGES 
  if (newMessages.length > 0) {
    const messageData = newMessages.map((msg) => {
      const textPart = msg.parts.find((p) => p.type === "text");
      const content = textPart?.text || "";

      return {
        id: msg.id,
        content,
        role: msg.role,
        conversationId: chatId,
        userId,
      };
    });

    await db.insert(message).values(messageData);
  }

  if (!existingTitle) {
  // get the earliest user message already saved in DB
  const firstMessageInDb = await db
    .select({ content: message.content })
    .from(message)
    .where(eq(message.conversationId, chatId))
    .orderBy(asc(message.createdAt))
    .limit(1);

  let title = "New Conversation";

  if (firstMessageInDb.length) {
    title = firstMessageInDb[0].content.slice(0, 50);
  } else {
    // fallback if first message not yet inserted
    const firstUserMessage = messages.find((m) => m.role === "user");
    title =
      firstUserMessage?.parts.find((p) => p.type === "text")?.text.slice(0, 50) ||
      "New Conversation";
  }

  await db
    .update(conversation)
    .set({
      title,
      updatedAt: new Date(),
    })
    .where(eq(conversation.id, chatId));
} else {
  await db
    .update(conversation)
    .set({ updatedAt: new Date() })
    .where(eq(conversation.id, chatId));
}
}

