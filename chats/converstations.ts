// creating conversation 

import { db } from "@/db/drizzle";
import { conversation } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { nanoid } from "nanoid";


 export async function createConverstation(userId: string, title?: string){
    const converstationId = nanoid();
    await db.insert(conversation)
    .values({
        id: converstationId,
        title : title || "new converstation",
        userId
    })
    return converstationId
    
}

// get users conversation

export async function getUserConverstations(userId:string){
 return await db.select().from(conversation)
 .where(eq(conversation.userId,userId))
 .orderBy(desc(conversation.updatedAt))
}

// get single user conversation
//  SELECT * FROM converstation WHERE user_id = $1 ORDER BY updated_at DES

export async function getUserConversationId(userId: string, conversationId: string) {
  const result = await db
    .select()
    .from(conversation)
    .where(
      and(
        eq(conversation.id, conversationId),
        eq(conversation.userId, userId)
      )
    )
    .limit(1);

  return result[0] ?? null;
}

