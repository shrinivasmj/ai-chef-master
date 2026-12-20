import { useEffect, useRef, useState } from "react"
import ReactMarkdown from "react-markdown"
import { apiRequest } from "../api.js"

const minimumTypingTime = 1_350

function wait(milliseconds) {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds))
}

export default function RecipeChat({ recipe }) {
  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState("")
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState("")
  const messagesContainer = useRef(null)

  useEffect(() => {
    const container = messagesContainer.current
    if (container) container.scrollTop = container.scrollHeight
  }, [messages, isSending, error])

  async function sendMessage(event) {
    event.preventDefault()
    const content = draft.trim()
    if (!content || isSending) return

    const nextMessages = [...messages, { role: "user", content }]
    const conversation = nextMessages.slice(-15)
    const startedAt = Date.now()
    setMessages(nextMessages)
    setDraft("")
    setError("")
    setIsSending(true)

    try {
      const { reply } = await apiRequest("/api/recipe/chat", {
        method: "POST",
        body: { recipe, messages: conversation },
      })
      const remainingTypingTime = minimumTypingTime - (Date.now() - startedAt)
      if (remainingTypingTime > 0) await wait(remainingTypingTime)
      setMessages((currentMessages) => [
        ...currentMessages,
        { role: "assistant", content: reply },
      ])
    } catch (requestError) {
      const remainingTypingTime = minimumTypingTime - (Date.now() - startedAt)
      if (remainingTypingTime > 0) await wait(remainingTypingTime)
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Pooja couldn’t reply just now. Please try again.",
      )
    } finally {
      setIsSending(false)
    }
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      event.currentTarget.form?.requestSubmit()
    }
  }

  return (
    <aside className="dashboard-panel pooja-chat-panel" aria-label="Chat with Pooja about this recipe">
      <header className="pooja-chat-header">
        <div className="pooja-avatar" aria-hidden="true">P</div>
        <div className="pooja-chat-identity">
          <strong>Pooja</strong>
          <span><i /> Recipe cooking assistant</span>
        </div>
        <span className="pooja-chat-mark" aria-hidden="true">✦</span>
      </header>

      <div className="pooja-chat-context">
        I’m here to help with this recipe’s steps, ingredients, and timing.
      </div>

      <div className="pooja-chat-messages" ref={messagesContainer} aria-live="polite">
        {messages.length === 0 && (
          <div className="pooja-message pooja-message--assistant">
            <span className="pooja-message-avatar" aria-hidden="true">P</span>
            <div className="pooja-message-body">
              <span className="pooja-message-author">Pooja <small>just now</small></span>
              <div className="pooja-message-bubble">
                Hi! I’m Pooja. Ask me about a step, timing, ingredient, or anything you want clarified while cooking this recipe.
              </div>
            </div>
          </div>
        )}

        {messages.map((message, index) => (
          <div className={`pooja-message pooja-message--${message.role}`} key={`${message.role}-${index}`}>
            {message.role === "assistant" && (
              <span className="pooja-message-avatar" aria-hidden="true">P</span>
            )}
            <div className="pooja-message-body">
              <span className="pooja-message-author">
                {message.role === "assistant" ? "Pooja" : "You"}
              </span>
              <div className="pooja-message-bubble">
                {message.role === "assistant"
                  ? <ReactMarkdown>{message.content}</ReactMarkdown>
                  : message.content}
              </div>
            </div>
          </div>
        ))}

        {isSending && (
          <div className="pooja-message pooja-message--assistant" role="status">
            <span className="pooja-message-avatar" aria-hidden="true">P</span>
            <div className="pooja-message-body">
              <span className="pooja-message-author">Pooja</span>
              <div className="pooja-typing-bubble">
                <span className="pooja-typing-dots" aria-hidden="true"><i /><i /><i /></span>
                <span>Pooja is typing…</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {error && <p className="pooja-chat-error" role="alert">{error}</p>}

      <form className="pooja-chat-form" onSubmit={sendMessage}>
        <label className="visually-hidden" htmlFor="pooja-message">Ask Pooja about this recipe</label>
        <textarea
          id="pooja-message"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about a step or ingredient…"
          maxLength={1_200}
          rows={2}
          disabled={isSending}
        />
        <div className="pooja-chat-form-footer">
          <span>Recipe questions only · Enter to send</span>
          <button type="submit" disabled={isSending || !draft.trim()} aria-label="Send message to Pooja">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="m22 2-7 20-4-9-9-4 20-7Z" />
              <path d="M22 2 11 13" />
            </svg>
          </button>
        </div>
      </form>
    </aside>
  )
}
