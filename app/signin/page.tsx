"use client";

import { signIn } from "@/lib/auth-client";
import {signin } from "@/server/user";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";

type FormData = {
  email: string;
  password: string;
};

const Signin = () => {
  const [error, setError] = useState("");
   const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>();

  const onsubmitForm = async (data: FormData) => {
    setError("");
    setLoading(true)

    try {
      await signin(data.email, data.password);
      // alert(`${data.name} was created successfully`);
    } catch (err: any) {
      setError(err?.message || "Signup failed");
    }finally{
      setLoading(false)
    }
  };

  // ONE error source (validation OR server)
  const formError =
    errors.email?.message ||
    errors.password?.message ||
    error;

  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <form
        className="flex flex-col gap-4 w-80"
        onSubmit={handleSubmit(onsubmitForm)}
      >

        <input
          type="email"
          {...register("email", {
            required: "Email is required",
            pattern: {
              value: /^\S+@\S+\.\S+$/,
              message: "Invalid email address",
            },
          })}
          placeholder="email"
          className="border border-gray-300 rounded-md p-2"
        />

        <input
          type="password"
          {...register("password", {
            required: "Password is required",
            minLength: {
              value: 6,
              message: "Minimum password length is 6",
            },
          })}
          placeholder="password"
          className="border border-gray-300 rounded-md p-2"
        />

        <button
          type="submit"
          className="bg-rose-400 p-2 text-white rounded-md"
          disabled ={loading}
        >
         {loading? "signining...":"Signin"}
        </button>

        <button className="bg-rose-600 text-white rounded p-1 cursor-pointer" onClick={()=>signIn.social({
          provider: "google"
        })}>Sign with Google</button>
        
      </form>

      {formError? 
        <p className="text-rose-500 mt-3 text-sm">{formError}</p>
      :<p>Don't have account? <Link href={'/signup'}>Signinup</Link></p>}
    </div>
  );
};

export default Signin;
