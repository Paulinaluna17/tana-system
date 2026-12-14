"use client";
import { useActionState, useEffect, useRef, useState } from "react";
import { ArrowRight, KeyRound, Mail } from "lucide-react";
import { Button, Card, CardContent, Field, Input } from "@/components/ui";
import { enter, sendMagicLink, type AuthState } from "@/app/actions/auth";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(enter, { step: "email" });
  const [linkState, linkAction, linkPending] = useActionState<AuthState, FormData>(sendMagicLink, {});
  const [email, setEmail] = useState("");
  const pwRef = useRef<HTMLInputElement>(null);
  const askPassword = state.step === "password";

  useEffect(() => {
    if (askPassword) pwRef.current?.focus();
  }, [askPassword]);

  return (
    <Card>
      <CardContent className="space-y-4">
        <form action={action} className="space-y-3">
          <input type="hidden" name="next" value={next} />
          <Field label="Tu email" htmlFor="email">
            <Input
              id="email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect="off"
              required
              placeholder="vos@ejemplo.com"
              className="h-12 text-base"
              value={email || state.email || ""}
              onChange={(e) => setEmail(e.target.value)}
              readOnly={askPassword}
            />
          </Field>
          {askPassword && (
            <Field label="Contraseña" htmlFor="password" hint="Equipo de Tana: tu contraseña de siempre.">
              <Input
                ref={pwRef}
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="h-12 text-base"
              />
            </Field>
          )}
          {state.error && (
            <p className="rounded-xl bg-danger/10 p-3 text-sm text-danger" role="alert">
              {state.error}
            </p>
          )}
          <Button className="h-12 w-full text-base" disabled={pending}>
            {askPassword ? <KeyRound /> : <ArrowRight />} {pending ? "Entrando…" : "Entrar"}
          </Button>
        </form>

        {askPassword ? (
          <div className="space-y-2 text-center">
            <form action={linkAction}>
              <input type="hidden" name="email" value={state.email ?? email} />
              <button className="text-xs text-muted underline-offset-2 hover:underline" disabled={linkPending}>
                <Mail className="mr-1 inline size-3" />
                ¿No te acordás la contraseña? Enviame un link por mail
              </button>
            </form>
            {linkState.message && <p className="text-xs text-muted">{linkState.message}</p>}
            <button
              type="button"
              className="text-xs text-muted underline-offset-2 hover:underline"
              onClick={() => window.location.reload()}
            >
              Usar otro email
            </button>
          </div>
        ) : (
          <p className="text-center text-xs text-muted">Escribí el email con el que te habilitó Tana y listo, sin contraseña.</p>
        )}
      </CardContent>
    </Card>
  );
}
