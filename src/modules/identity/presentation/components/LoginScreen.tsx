"use client"

import { useActionState, useState } from "react"
import { Brand } from "@/shared/ui/Brand"
import {
  GovArrowRightIcon,
  GovCheckIcon,
  GovGlobeIcon,
  GovLockIcon,
  GovShieldCheckIcon,
  GovUserIcon,
} from "@/shared/ui/govco-icons"
import type { DemoProfilesDto } from "../../application/dto/identity.dto"
import { signInAction } from "../actions/session.actions"

export function LoginScreen({ roles, defaultRole }: DemoProfilesDto) {
  const [state, formAction, isPending] = useActionState(signInAction, { error: "" })
  const [role, setRole] = useState(defaultRole)
  // Campos ilustrativos: no llevan `name`, así que su contenido nunca sale del navegador.
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)

  return (
    <main className="login-screen">
      <div className="login-backdrop" aria-hidden="true">
        <div className="login-orbit orbit-one" />
        <div className="login-orbit orbit-two" />
        <div className="login-grid" />
      </div>
      <div className="login-wrap">
        <div className="login-topline">
          <Brand />
          <div className="secure-indicator"><span className="secure-dot" /> Entorno seguro</div>
        </div>
        <section className="login-card" aria-labelledby="login-title">
          <div className="login-intro">
            <div className="login-symbol"><GovGlobeIcon size={24} /></div>
            <p className="eyebrow">SISTEMA DE INTELIGENCIA TERRITORIAL</p>
            <h1 id="login-title">Bienvenido a la RNI</h1>
            <p>Consulta información agregada para orientar decisiones que transforman los territorios.</p>
          </div>
          <form className="login-form" action={formAction}>
            <input type="hidden" name="role" value={role} />
            <label className="field-label" htmlFor="login-email">Usuario / Correo</label>
            <div className="input-shell">
              <GovUserIcon size={17} />
              <input id="login-email" autoComplete="username" placeholder="nombre@entidad.gov.co" value={email} onChange={(event) => setEmail(event.target.value)} />
            </div>
            <div className="label-row">
              <label className="field-label" htmlFor="login-password">Contraseña</label>
              <button type="button" className="text-button" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}>
                {showPassword ? "Ocultar" : "Mostrar"}
              </button>
            </div>
            <div className="input-shell">
              <GovLockIcon size={17} />
              <input id="login-password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Ingresa tu contraseña" value={password} onChange={(event) => setPassword(event.target.value)} />
            </div>
            <fieldset className="role-fieldset">
              <legend className="field-label">Selecciona tu perfil de demostración</legend>
              <div className="role-options">
                {roles.map((item) => (
                  <button type="button" key={item} className={`role-option ${role === item ? "selected" : ""}`} onClick={() => setRole(item)} aria-pressed={role === item}>
                    <span className="role-check">{role === item && <GovCheckIcon size={12} />}</span>
                    <span>{item}</span>
                  </button>
                ))}
              </div>
            </fieldset>
            {state.error && <p role="alert">{state.error}</p>}
            <button className="primary-button login-submit" type="submit" disabled={isPending}>
              Iniciar sesión <GovArrowRightIcon size={17} />
            </button>
          </form>
          <div className="login-legal">
            <div className="legal-icon"><GovShieldCheckIcon size={17} /></div>
            <div>
              <strong>Privacidad desde el diseño</strong>
              <p>Acceso de demostración: no es autenticación real. No se envían ni almacenan credenciales; solo el perfil elegido, en una cookie temporal.</p>
            </div>
          </div>
        </section>
        <div className="login-footnote">
          <span><GovLockIcon size={14} /> La plataforma institucional debe usar TLS 1.3 y autenticación JWT.</span>
          <span>© 2025 · Información agregada y anonimizada</span>
        </div>
      </div>
    </main>
  )
}