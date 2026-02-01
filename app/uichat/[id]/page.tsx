import Chat from "@/app/components/chat";
import { getUserConversationId, loadChat } from "@/chats";
import { getSession } from "@/server/user";
import { redirect } from "next/navigation";

interface PageProps {
  params: Promise<{ id: string }>;
}

const ChatPage = async ({ params }: PageProps) => {
  const { id } = await params;
  const user = await getSession();
  
  if (!user) {
    redirect("/signin");
  }

  // Validate the conversation belongs to the user
  const conversation = await getUserConversationId(user.user.id, id);
  
  if (!conversation) {
    redirect("/chats");
  }

  // Load messages once
  const initialMessages = await loadChat(id);
  
  return (
    <div>
      <Chat 
        initialMessages={initialMessages} 
        conversationId={id}
        conversationTitle={conversation.title || "Chat"}
      />
    </div>
  );
};

export default ChatPage;