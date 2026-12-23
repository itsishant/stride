import type { Metadata } from "next";
import { AuthForm } from "../auth-form";
import { safeNext } from "../safe-next";

export const metadata: Metadata = { title: "Create your account" };

export default async function RegisterPage({ searchParams }: PageProps<"/register">) {
  return <AuthForm mode="register" next={safeNext((await searchParams).next)} />;
}
