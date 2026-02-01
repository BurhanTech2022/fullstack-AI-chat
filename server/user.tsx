"use server";

import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export async function signup(email: string, password: string, name: string) {
  const user = await auth.api.signUpEmail({
    body: {
      email,
      password,
      name,
    },
  });
  if (user) {
    redirect("/signin");
  }

  return user;
}

export async function signin(email: string, password: string) {
  const data = await auth.api.signInEmail({
    body: {
      email,
      password,
    },
  });

  if (!data.user) {
    return { error: "You must sign in" };
  }
  redirect("/dashboard");
}

export async function signOut() {
  await auth.api.signOut({
    headers: await headers(), // send session cookie
  });

  redirect("/signin"); // move user out after logout
}

export async function getSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  return session;
}
