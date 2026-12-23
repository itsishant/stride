import type { Metadata } from "next";
import { AuthForm } from "../auth-form";
import { safeNext } from "../safe-next";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  return <AuthForm mode="login" next={safeNext((await searchParams).next)} />;
}
