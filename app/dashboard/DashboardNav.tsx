"use client"

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import Link from "next/link"
import { signOut } from "@/server/user"

type User = {
  name?: string | null
  email?: string | null,
}




export default function DashboardNav({ user }: { user: User | undefined }) {
  return (
    <nav className="w-full max-w-2xl flex justify-between p-4">
    <div className="flex flex-col">
        <p className="font-bold text-xl">Welcome To Dashboard</p>
      <p className="text-white rounded p-1 text-center w-24 mt-2 cursor-pointer
      bg-gray-900"><Link href={"/uichat"}>Start Chat</Link></p>
    </div>

      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button variant="ghost" className="bg-red-200 ">
            <Avatar>
              <AvatarFallback className="bg-primary text-white">
                {user?.name?.charAt(0)}
              </AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent>
          <DropdownMenuLabel>
            <div className="bg-gray-50 rounded-lg p-2">
              <p>{user?.name}</p>
              <p className="text-sm text-gray-600">{user?.email}</p>
              <p className="text-rose-500 p-2 ml-5">
                <button className="cursor-pointer" onClick={signOut}>Singout</button>
              </p>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuContent>
      </DropdownMenu>
    </nav>
  )
}
