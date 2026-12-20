export async function apiRequest(path, { method = "GET", body } = {}) {
  const options = {
    method,
    credentials: "same-origin",
    headers: {},
  }

  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json"
    options.body = JSON.stringify(body)
  }

  const response = await fetch(path, options)
  const result = await response.json()

  if (!response.ok) {
    throw new Error(result?.error || "The request could not be completed.")
  }

  return result
}
