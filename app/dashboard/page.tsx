import { redirect } from "next/navigation";
import DashboardNav from "./DashboardNav"
import { getSession } from "@/server/user"

export default async function Dashboard() {
  const session = await getSession()
   console.log(session, "show me")
     if (!session?.user) {
    redirect("/signin");
  }
  return (
    <div className="flex flex-col items-center min-h-screen cursor-pointer">
      <DashboardNav user={session?.user} />
    </div>
  )
}
