import { loadChat, saveChat } from "@/chats";
import { getSession } from "@/server/user";
import { openai } from "@ai-sdk/openai";
import { 
  convertToModelMessages, 
  createIdGenerator, 
  streamText, 
  UIMessage, 
  validateUIMessages 
} from "ai";

export const maxDuration = 30;

export async function POST(request: Request) {
  try {
    // Authenticate user
    const user = await getSession();
    if (!user) {
      return Response.json(
        { error: "Unauthorized" }, 
        { status: 401 }
      );
    }

    const body = await request.json();
    const { messages, message: singleMessage, conversationId } = body;

    if (!conversationId) {
      return Response.json(
        { error: "conversationId is required" }, 
        { status: 400 }
      );
    }

    let allMessages: UIMessage[];
    if (singleMessage) {
      const previousMessages = await loadChat(conversationId);
      allMessages = [...previousMessages, singleMessage];
    } else if (messages) {
      allMessages = messages;
    } else {
      return Response.json(
        { error: "Messages are required" }, 
        { status: 400 }
      );
    }

    // Validate messages
    let validatedMessages: UIMessage[];
    try {
      validatedMessages = await validateUIMessages({
        messages: allMessages
      });
    } catch (error) {
      return Response.json(
        { error: "Invalid messages format" }, 
        { status: 400 }
      );
    }

    // Stream the AI response
    const result = await streamText({
      model: openai('gpt-4o'),
      messages: await convertToModelMessages(validatedMessages),
    });

  

    return result.toUIMessageStreamResponse({
      originalMessages: validatedMessages,
      generateMessageId: createIdGenerator({
        prefix: 'msg_',
        size: 16
      }),
      onFinish: async ({ messages }) => {
        try {
          await saveChat({ 
            chatId: conversationId, 
            messages 
          });
        } catch (error) {
          console.error('Error saving chat:', error);
          // Consider logging to a service like Sentry
        }
      }
    });

  } catch (error) {
    console.error("Chat completion error:", error);
    return Response.json(
      { error: "Internal server error" }, 
      { status: 500 }
    );
  }
}