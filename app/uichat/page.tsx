import { createConverstation } from "@/chats"
import { getSession } from "@/server/user"
import { redirect } from "next/navigation"

const NewChatPage = async ()=>{
    // get the user from userinf0

    const user = await getSession()

    if(!user){
     redirect('/signin')
    }

    const conversationId = await createConverstation(user.user.id)
    redirect(`/uichat/${conversationId}`)

}

export default NewChatPage