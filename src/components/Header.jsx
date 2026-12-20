import { useState } from "react"
import chef from "../assets/chef-claude-icon.png";
import { apiRequest } from "../api.js"

export default function Header({ user }) {
  const [logoutError, setLogoutError] = useState("")
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  async function signOut() {
    setLogoutError("")
    setIsLoggingOut(true)
    try {
      await apiRequest("/api/auth/logout", { method: "POST" })
      window.location.replace("/")
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : "Unable to sign out.")
      setIsLoggingOut(false)
    }
  }

  return (
    <header className="dashboard-header">
      <div className="dashboard-header-inner">
        <a className="dashboard-brand" href="/" aria-label="AI Chef-Master home">
          <img src={chef} alt="" className="dashboard-brand-logo" />
          <span>
            <strong>AI Chef-Master</strong>
            <small>Your personal cooking studio</small>
          </span>
        </a>
        <div className="dashboard-header-actions">
          <span className="dashboard-session-label">
            {user?.isDemo ? "Demo session" : user?.name}
          </span>
          <button
            className="dashboard-signout"
            type="button"
            onClick={signOut}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </div>
      {logoutError && <p className="dashboard-logout-error" role="alert">{logoutError}</p>}
    </header>
  )
}