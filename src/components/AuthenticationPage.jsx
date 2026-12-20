import { useState } from "react"
import chef from "../assets/chef-claude-icon.png"
import { apiRequest } from "../api.js"
import TryDemoButton from "./TryDemoButton.jsx"
import "./AuthenticationPage.css"

function PasswordField({
  autoComplete,
  disabled,
  label,
  maxLength,
  minLength,
  name,
  placeholder,
}) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <label className="auth-password-field">
      {label}
      <span className="auth-password-control">
        <input
          type={isVisible ? "text" : "password"}
          name={name}
          autoComplete={autoComplete}
          placeholder={placeholder}
          minLength={minLength}
          maxLength={maxLength}
          required
          disabled={disabled}
        />
        <button
          className="auth-password-toggle"
          type="button"
          aria-label={isVisible ? "Hide password" : "Show password"}
          aria-pressed={isVisible}
          onClick={() => setIsVisible((visible) => !visible)}
          disabled={disabled}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            {isVisible ? (
              <>
                <path d="M3 3l18 18" />
                <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                <path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a15.7 15.7 0 0 1-3.2 4.1" />
                <path d="M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10.2 10.2 0 0 0 4-.8" />
              </>
            ) : (
              <>
                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
                <circle cx="12" cy="12" r="3" />
              </>
            )}
          </svg>
        </button>
      </span>
    </label>
  )
}

export default function AuthenticationPage({ mode }) {
  const isSignUp = mode === "signup"
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function submitForm(event) {
    event.preventDefault()
    setError("")

    const formData = new FormData(event.currentTarget)
    const password = formData.get("password")
    const payload = {
      email: formData.get("email"),
      password,
    }

    if (isSignUp) {
      if (password !== formData.get("confirmPassword")) {
        setError("Those passwords don’t match. Please try again.")
        return
      }
      payload.name = formData.get("name")
    }

    setIsSubmitting(true)
    try {
      await apiRequest(isSignUp ? "/api/auth/register" : "/api/auth/login", {
        method: "POST",
        body: payload,
      })
      window.location.assign("/dashboard")
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to complete your request. Please try again.",
      )
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-form-side">
        <a className="auth-brand" href="/" aria-label="AI Chef-Master home">
          <img src={chef} alt="" />
          <span>AI Chef-Master</span>
        </a>

        <div className="auth-form-wrap">
          <p className="auth-eyebrow"><span /> {isSignUp ? "A fresh start in your kitchen" : "Welcome back"}</p>
          <h1>{isSignUp ? "Create your account." : "Good to have you back."}</h1>
          <p className="auth-description">
            {isSignUp
              ? "Save a place for inspiration and discover what’s possible with the ingredients you have."
              : "Sign in to pick up where your next delicious idea begins."}
          </p>

          <form className="auth-form" onSubmit={submitForm}>
            {isSignUp && (
              <label>
                Your name
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  placeholder="e.g. Alex Morgan"
                  maxLength={80}
                  required
                  disabled={isSubmitting}
                />
              </label>
            )}
            <label>
              Email address
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
                maxLength={254}
                required
                disabled={isSubmitting}
              />
            </label>
            <PasswordField
              label="Password"
              name="password"
              autoComplete={isSignUp ? "new-password" : "current-password"}
              placeholder={isSignUp ? "At least 10 characters" : "Enter your password"}
              minLength={isSignUp ? 10 : undefined}
              maxLength={128}
              disabled={isSubmitting}
            />
            {isSignUp && (
              <PasswordField
                label="Confirm password"
                name="confirmPassword"
                autoComplete="new-password"
                placeholder="Enter your password again"
                minLength={10}
                maxLength={128}
                disabled={isSubmitting}
              />
            )}

            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="auth-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? (isSignUp ? "Creating your account..." : "Signing in...")
                : (isSignUp ? "Create account" : "Sign in")}
              <span aria-hidden="true">→</span>
            </button>
          </form>

          {!isSignUp && (
            <div className="auth-demo-divider"><span /> or explore first <span /></div>
          )}
          <TryDemoButton
            buttonClassName="auth-demo-button"
            wrapperClassName="auth-demo-control"
            label={isSignUp ? "Try the demo instead" : "Try demo"}
          />

          <p className="auth-switch">
            {isSignUp ? "Already have an account?" : "New to AI Chef-Master?"}
            {" "}
            <a href={isSignUp ? "/login" : "/signup"}>
              {isSignUp ? "Sign in" : "Create an account"}
            </a>
          </p>
          <a className="auth-back-home" href="/">← Back to home</a>
        </div>

        <p className="auth-legal">Your account is stored securely on this server. Passwords are never saved in plain text.</p>
      </section>

      <aside className="auth-story-side">
        <div className="auth-story-content">
          <span className="auth-story-mark" aria-hidden="true">“</span>
          <p>Make something wonderful with what’s already in your kitchen.</p>
          <span className="auth-story-rule" />
          <small>GOOD FOOD. LESS GUESSWORK.</small>
        </div>
        <div className="auth-story-caption">
          <span>Everyday ingredients, new inspiration.</span>
          <span>AI CHEF-MASTER</span>
        </div>
      </aside>
    </main>
  )
}
