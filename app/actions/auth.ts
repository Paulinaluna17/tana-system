"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { promoteIfTanaAdmin } from "@/lib/admin-emails";

const emailSchema = z.string().trim().toLowerCase().email();

function safeNext(next: unknown): string {
  const n = typeof next === "string" ? next : "";
  return n.startsWith("/") && !n.startsWith("//") ? n : "/";
}

export type AuthState = {
  step?: "email" | "password";
  email?: string;
  error?: string;
  message?: string;
};

/** A dónde va cada persona después de entrar. */
async function homePath(userId: string, isAdmin: boolean): Promise<string> {
  if (isAdmin) return "/inicio";
  const admin = createAdminClient();
  const { data } = await admin.from("memberships").select("workspaces(slug)").eq("user_id", userId).limit(1);
  const slug = (data?.[0] as unknown as { workspaces: { slug: string } | null } | undefined)?.workspaces?.slug;
  return slug ? `/portal/${slug}` : "/sin-acceso";
}

/**
 * Paso único de ingreso:
 * - Clientes: escriben su email y, si está habilitado (tiene acceso a alguna marca), entran directo.
 * - Equipo de Tana: como ven todos los clientes y los pagos, además piden su contraseña.
 */
export async function enter(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) return { step: "email", error: "Revisá el email." };
  const email = parsed.data;
  const next = safeNext(formData.get("next"));
  const admin = createAdminClient();

  const { data: profile } = await admin.from("profiles").select("id, is_tana_admin").eq("email", email).maybeSingle();
  const envAdmin = (process.env.TANA_ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .includes(email);
  const isAdmin = !!profile?.is_tana_admin || (envAdmin && !!profile);

  if (!profile) return { step: "email", email, error: "Ese email no tiene acceso todavía. Pedile a Tana Studio que te habilite." };

  // ---- Equipo de Tana: email + contraseña ----
  if (isAdmin) {
    const password = String(formData.get("password") ?? "");
    if (!password) return { step: "password", email };
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) return { step: "password", email, error: "Contraseña incorrecta." };
    await promoteIfTanaAdmin(data.user.id, data.user.email);
    redirect(next !== "/" ? next : "/inicio");
  }

  // ---- Clientes: solo email (si tiene acceso a alguna marca) ----
  const { count } = await admin.from("memberships").select("user_id", { count: "exact", head: true }).eq("user_id", profile.id);
  if (!count) return { step: "email", email, error: "Ese email no tiene acceso todavía. Pedile a Tana Studio que te habilite." };

  // Se genera un acceso de un solo uso del lado del servidor y se usa en el momento: la persona no ve ningún link.
  const { data: link, error: linkError } = await admin.auth.admin.generateLink({ type: "magiclink", email });
  const tokenHash = link?.properties?.hashed_token;
  if (linkError || !tokenHash) return { step: "email", email, error: "No pudimos iniciar tu sesión. Probá de nuevo en un minuto." };
  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ type: "magiclink", token_hash: tokenHash });
  if (error) return { step: "email", email, error: "No pudimos iniciar tu sesión. Probá de nuevo en un minuto." };
  redirect(next !== "/" ? next : await homePath(profile.id, false));
}

/** Para el equipo de Tana que no recuerda su contraseña: link por mail (llega a quienes son miembros del equipo de Supabase o con SMTP propio). */
export async function sendMagicLink(_: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) return { step: "password", error: "Revisá el email." };
  const supabase = await createClient();
  const appUrl = process.env.APP_URL ?? "http://localhost:3000";
  await supabase.auth.signInWithOtp({
    email: parsed.data,
    options: { shouldCreateUser: false, emailRedirectTo: `${appUrl}/auth/callback?next=/perfil` },
  });
  return { step: "password", email: parsed.data, message: "Si el mail puede llegarte, te mandamos un link para entrar. Revisá tu bandeja (y spam)." };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
