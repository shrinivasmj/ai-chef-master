import { useEffect, useState } from "react"
import { apiRequest } from "../api.js"

export default function TryDemoButton({
  buttonClassName,
  wrapperClassName = "",
  label = "Try demo",
}) {
  const [isStarting, setIsStarting] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    function resetButtonState() {
      setIsStarting(false)
      setError("")
    }

    window.addEventListener("pageshow", resetButtonState)
    return () => window.removeEventListener("pageshow", resetButtonState)
  }, [])

  async function startDemo() {
    setIsStarting(true)
    setError("")

    try {
      await apiRequest("/api/auth/demo", { method: "POST" })
      window.location.assign("/dashboard")
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to open the demo. Please try again.",
      )
      setIsStarting(false)
    }
  }

  return (
    <div className={`try-demo-control ${wrapperClassName}`}>
      <button
        type="button"
        className={buttonClassName}
        onClick={startDemo}
        disabled={isStarting}
      >
        {isStarting ? "Opening demo..." : label}
      </button>
      {error && <p className="try-demo-error" role="alert">{error}</p>}
    </div>
  )
}
