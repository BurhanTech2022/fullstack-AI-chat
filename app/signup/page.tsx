"use client";

import { signup } from "@/server/user";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";

type FormData = {
  email: string;
  password: string;
  name: string;
};

const Signup = () => {
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>();

  const onsubmitForm = async (data: FormData) => {
    setError("");

    try {
      await signup(data.email, data.password, data.name);
      alert(`${data.name} was created successfully`);
    } catch (err: any) {
      setError(err?.message || "Signup failed");
    }
  };

  // ONE error source (validation OR server)
  const formError =
    errors.email?.message ||
    errors.password?.message ||
    errors.name?.message || error;

  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <form
        className="flex flex-col gap-4 w-80"
        onSubmit={handleSubmit(onsubmitForm)}
      >
        <input
          type="text"
          {...register("name", {
            required: "Name is required",
          })}
          placeholder="name"
          className="border border-gray-300 rounded-md p-2"
        />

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
        >
          Signup
        </button>
      </form>

      {formError?
        <p className="text-rose-500 mt-3 text-sm">{formError}</p> :
         <p>Already has account? <Link href={'/signin'}>Signin</Link></p>
      }
    </div>
  );
};

export default Signup;
