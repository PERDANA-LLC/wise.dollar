"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createUser, emailTaken, findLogin, saveProgress, savePlanData } from "@/lib/db";
import { checkPassword, currentUser, endSession, hashPassword, startSession } from "@/lib/auth";
import { getLesson } from "@/lib/lessons";
import { normalize } from "@/lib/engine";

export type FormState = { error?: string };

export async function signup(_prev: FormState, form: FormData): Promise<FormState> {
  const name = String(form.get("name") || "").trim();
  const email = String(form.get("email") || "").trim().toLowerCase();
  const password = String(form.get("password") || "");
  const guestPlan = String(form.get("guestPlan") || "");
  if (!name || !email.includes("@")) return { error: "Please enter your name and a real email address." };
  if (password.length < 8) return { error: "Your password needs at least 8 characters." };
  if (await emailTaken(email)) return { error: "That email already has an account. Please log in." };
  const id = await createUser(email, name, hashPassword(password));
  // Keep the numbers they typed before signing up.
  if (guestPlan) { try { await savePlanData(id, JSON.stringify(normalize(JSON.parse(guestPlan)))); } catch { /* ignore a bad draft */ } }
  await startSession(id);
  redirect("/dashboard");
}

export async function login(_prev: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") || "").trim().toLowerCase();
  const password = String(form.get("password") || "");
  const row = await findLogin(email);
  if (!row || !checkPassword(password, row.password_hash)) return { error: "That email and password do not match." };
  await startSession(row.id);
  redirect("/dashboard");
}

export async function logout() {
  await endSession();
  redirect("/");
}

/** Saves the signed-in user's numbers. Guests keep theirs in the browser only. */
export async function savePlan(json: string) {
  const user = await currentUser();
  if (!user || json.length > 200_000) return { saved: false };
  try { await savePlanData(user.id, JSON.stringify(normalize(JSON.parse(json)))); } catch { return { saved: false }; }
  return { saved: true };
}

export async function finishQuiz(lessonId: number, score: number) {
  const user = await currentUser();
  if (!user) return { saved: false };
  const lesson = getLesson(lessonId);
  if (!lesson || lesson.quiz.length === 0) return { saved: false };
  const total = lesson.quiz.length;
  await saveProgress(user.id, lessonId, Math.max(0, Math.min(score, total)), total);
  revalidatePath("/dashboard");
  return { saved: true };
}
