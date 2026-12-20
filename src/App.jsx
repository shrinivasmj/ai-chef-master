
import { useEffect, useState } from "react"
import LandingPage from "./components/LandingPage.jsx"
import AuthenticationPage from "./components/AuthenticationPage.jsx"
import Header from "./components/Header.jsx"
import Main from "./components/Main.jsx"
import { apiRequest } from "./api.js"
import "./Dashboard.css"

function ProtectedDashboard() {
  const [user, setUser] = useState(null)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true

    apiRequest("/api/auth/session")
      .then(({ user: currentUser }) => {
        if (!active) return
        if (!currentUser) {
          window.location.replace("/login?next=%2Fdashboard")
          return
        }
        setUser(currentUser)
      })
      .catch(() => {
        if (active) {
          setError("Could not verify your session. Check that the API server is running, then try again.")
        }
      })

    return () => {
      active = false
    }
  }, [])

  if (error) {
    return (
      <main className="dashboard-auth-state">
        <p role="alert">{error}</p>
        <a href="/login">Return to sign in</a>
      </main>
    )
  }

  if (!user) {
    return (
      <main className="dashboard-auth-state" role="status">
        <span className="dashboard-spinner" aria-hidden="true" />
        <p>Checking your kitchen session…</p>
      </main>
    )
  }

  return (
    <div className="dashboard-page">
      <Header user={user} />
      <Main />
    </div>
  )
}

export default function App() {
  const currentPath = window.location.pathname.replace(/\/+$/, "") || "/"

  if (currentPath === "/dashboard") {
    return <ProtectedDashboard />
  }
  if (currentPath === "/login") {
    return <AuthenticationPage mode="login" />
  }
  if (currentPath === "/signup") {
    return <AuthenticationPage mode="signup" />
  }

  return <LandingPage />
}