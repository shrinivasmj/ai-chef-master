import assert from "node:assert/strict"
import { mkdtempSync, readFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import test from "node:test"
import { AuthError, createAuthStore } from "./authStore.js"

function createTemporaryStore(t) {
  const directory = mkdtempSync(join(tmpdir(), "chef-master-auth-"))
  t.after(() => rmSync(directory, { recursive: true, force: true }))
  return { directory, store: createAuthStore(join(directory, "auth.json")) }
}

test("registered accounts persist and only the matching password logs in", async (t) => {
  const { directory, store } = createTemporaryStore(t)
  const password = "correct horse battery"
  const registration = await store.register({
    name: "Test Cook",
    email: "Cook@example.com",
    password,
  })

  assert.equal(registration.user.email, "cook@example.com")
  assert.equal(store.getUserForToken(registration.token).id, registration.user.id)

  const savedData = readFileSync(join(directory, "auth.json"), "utf8")
  assert.equal(savedData.includes(password), false)
  assert.equal(savedData.includes(registration.token), false)

  await assert.rejects(
    store.login({ email: "cook@example.com", password: "incorrect password" }),
    (error) => error instanceof AuthError && error.status === 401,
  )

  const reopenedStore = createAuthStore(join(directory, "auth.json"))
  const login = await reopenedStore.login({ email: "COOK@example.com", password })
  assert.equal(login.user.id, registration.user.id)
  assert.equal(reopenedStore.getUserForToken(registration.token).email, "cook@example.com")
})

test("demo sessions allow dashboard access without creating an account", (t) => {
  const { directory, store } = createTemporaryStore(t)
  const demo = store.createDemoSession()
  const reopenedStore = createAuthStore(join(directory, "auth.json"))

  assert.equal(demo.user.isDemo, true)
  assert.equal(reopenedStore.getUserForToken(demo.token).name, "Guest chef")
  assert.deepEqual(JSON.parse(readFileSync(join(directory, "auth.json"), "utf8")).users, [])
})

test("registration enforces password length and unique email addresses", async (t) => {
  const { store } = createTemporaryStore(t)

  await assert.rejects(
    store.register({ name: "Test Cook", email: "cook@example.com", password: "short" }),
    (error) => error instanceof AuthError && error.status === 400,
  )

  await store.register({
    name: "Test Cook",
    email: "cook@example.com",
    password: "correct horse battery",
  })

  await assert.rejects(
    store.register({
      name: "Another Cook",
      email: "COOK@example.com",
      password: "another correct password",
    }),
    (error) => error instanceof AuthError && error.status === 409,
  )
})
