"use client";

import { useActionState } from "react";
import { signInAction, type AuthState } from "@/app/actions/auth-actions";

const initialState: AuthState = {};

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(signInAction, initialState);

  return (
    <form action={formAction} className="space-y-4 rounded-xl border bg-white p-6 shadow-sm">
      <h1 className="text-xl font-semibold text-zinc-900">Sign in</h1>
      <p className="text-sm text-zinc-500">Use seeded credentials to access documents.</p>
      <div className="space-y-2">
        <label htmlFor="email" className="text-sm text-zinc-700">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="w-full rounded-md border px-3 py-2 text-sm"
          placeholder="user1@example.com"
        />
      </div>
      <div className="space-y-2">
        <label htmlFor="password" className="text-sm text-zinc-700">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          className="w-full rounded-md border px-3 py-2 text-sm"
          placeholder="password123"
        />
      </div>
      {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        {isPending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
