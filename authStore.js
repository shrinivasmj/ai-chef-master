import { Buffer } from "node:buffer"
import { createHash, randomBytes, randomUUID, scrypt as scryptCallback, timingSafeEqual } from "node:crypto"
import { existsSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from "node:fs"
import { dirname, resolve } from "node:path"
import process from "node:process"
import { promisify } from "node:util"

const scrypt = promisify(scryptCallback)
const passwordKeyLength = 64
const passwordHashOptions = { N: 16_384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }
const accountSessionDuration = 7 * 24 * 60 * 60 * 1000
const demoSessionDuration = 8 * 60 * 60 * 1000
const dummySalt = Buffer.alloc(16, 0xa5)

export class AuthError extends Error {
  constructor(status, message) {
    super(message)
    this.name = "AuthError"
    this.status = status
  }
}

function hashSessionToken(token) {
  return createHash("sha256").update(token).digest("hex")
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    isDemo: false,
  }
}

function validateEmail(value) {
  if (typeof value !== "string") {
    throw new AuthError(400, "Enter a valid email address.")
  }

  const email = value.trim().toLowerCase()
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AuthError(400, "Enter a valid email address.")
  }

  return email
}

function validatePassword(value) {
  if (
    typeof value !== "string" ||
    [...value].length < 10 ||
    Buffer.byteLength(value, "utf8") > 128
  ) {
    throw new AuthError(400, "Password must be at least 10 characters and no more than 128 bytes.")
  }

  return value
}

function readStore(filePath) {
  if (!existsSync(filePath)) {
    return { version: 1, users: [], sessions: [] }
  }

  const store = JSON.parse(readFileSync(filePath, "utf8"))
  if (
    store?.version !== 1 ||
    !Array.isArray(store.users) ||
    !Array.isArray(store.sessions)
  ) {
    throw new Error(`Authentication data at ${filePath} has an unsupported format.`)
  }

  return store
}

function writeStore(filePath, store) {
  const temporaryPath = `${filePath}.${process.pid}.${randomUUID()}.tmp`

  try {
    writeFileSync(temporaryPath, JSON.stringify(store), {
      encoding: "utf8",
      flag: "wx",
      mode: 0o600,
    })
    renameSync(temporaryPath, filePath)
  } catch (error) {
    if (existsSync(temporaryPath)) {
      unlinkSync(temporaryPath)
    }
    throw error
  }
}

export function createAuthStore(
 filePath = process.env.AUTH_DATA_FILE || resolve("data", "auth-store.json"),
) {
  const resolvedPath = resolve(filePath)
  mkdirSync(dirname(resolvedPath), { recursive: true })
  let store = readStore(resolvedPath)

  if (!existsSync(resolvedPath)) {
    writeStore(resolvedPath, store)
  }

  function persist(nextStore) {
    writeStore(resolvedPath, nextStore)
    store = nextStore
  }

  function createSession(userId, isDemo = false) {
    const token = randomBytes(32).toString("base64url")
    const duration = isDemo ? demoSessionDuration : accountSessionDuration
    const expiresAt = Date.now() + duration
    const nextStore = {
      ...store,
      sessions: [
        ...store.sessions.filter((session) => session.expiresAt > Date.now()),
        {
          tokenHash: hashSessionToken(token),
          userId,
          isDemo,
          createdAt: Date.now(),
          expiresAt,
        },
      ],
    }
    persist(nextStore)

    return {
      token,
      maxAge: Math.floor(duration / 1000),
      expiresAt,
    }
  }

  async function register({ name, email: emailValue, password: passwordValue }) {
    const normalizedEmail = validateEmail(emailValue)
    const password = validatePassword(passwordValue)
    const normalizedName = typeof name === "string" ? name.trim() : ""

    if (!normalizedName || normalizedName.length > 80) {
      throw new AuthError(400, "Enter your name (up to 80 characters).")
    }
    if (store.users.some((user) => user.email === normalizedEmail)) {
      throw new AuthError(409, "An account with that email already exists. Sign in instead.")
    }

    const salt = randomBytes(16)
    const derivedKey = await scrypt(password, salt, passwordKeyLength, passwordHashOptions)
    const user = {
      id: randomUUID(),
      name: normalizedName,
      email: normalizedEmail,
      passwordSalt: salt.toString("base64url"),
      passwordHash: Buffer.from(derivedKey).toString("base64url"),
      createdAt: Date.now(),
    }

    if (store.users.some((existingUser) => existingUser.email === normalizedEmail)) {
      throw new AuthError(409, "An account with that email already exists. Sign in instead.")
    }

    persist({ ...store, users: [...store.users, user] })
    return { user: publicUser(user), ...createSession(user.id) }
  }

  async function login({ email: emailValue, password: passwordValue }) {
    let email
    try {
      email = validateEmail(emailValue)
    } catch (error) {
      if (error instanceof AuthError) {
        await scrypt(
          typeof passwordValue === "string" ? passwordValue : "",
          dummySalt,
          passwordKeyLength,
          passwordHashOptions,
        )
        throw new AuthError(401, "Email or password is incorrect.")
      }
      throw error
    }

    if (typeof passwordValue !== "string" || Buffer.byteLength(passwordValue, "utf8") > 128) {
      throw new AuthError(401, "Email or password is incorrect.")
    }

    const user = store.users.find((candidate) => candidate.email === email)
    if (!user) {
      await scrypt(passwordValue, dummySalt, passwordKeyLength, passwordHashOptions)
      throw new AuthError(401, "Email or password is incorrect.")
    }

    const derivedKey = Buffer.from(
      await scrypt(
        passwordValue,
        Buffer.from(user.passwordSalt, "base64url"),
        passwordKeyLength,
        passwordHashOptions,
      ),
    )
    const expectedHash = Buffer.from(user.passwordHash, "base64url")
    if (
      derivedKey.length !== expectedHash.length ||
      !timingSafeEqual(derivedKey, expectedHash)
    ) {
      throw new AuthError(401, "Email or password is incorrect.")
    }

    return { user: publicUser(user), ...createSession(user.id) }
  }

  function createDemoSession() {
    return {
      user: { id: "demo", name: "Guest chef", email: null, isDemo: true },
      ...createSession(null, true),
    }
  }

  function getUserForToken(token) {
    if (typeof token !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(token)) {
      return null
    }

    const tokenHash = hashSessionToken(token)
    const session = store.sessions.find(
      (candidate) => candidate.tokenHash === tokenHash && candidate.expiresAt > Date.now(),
    )
    if (!session) return null
    if (session.isDemo) {
      return { id: "demo", name: "Guest chef", email: null, isDemo: true }
    }

    const user = store.users.find((candidate) => candidate.id === session.userId)
    return user ? publicUser(user) : null
  }

  function revokeToken(token) {
    if (typeof token !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(token)) {
      return
    }

    const tokenHash = hashSessionToken(token)
    const sessions = store.sessions.filter((session) => session.tokenHash !== tokenHash)
    if (sessions.length !== store.sessions.length) {
      persist({ ...store, sessions })
    }
  }

  return { register, login, createDemoSession, getUserForToken, revokeToken }
}

export function sessionCookie(token, maxAge) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : ""
  return `chef_master_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}${secure}`
}

export function clearSessionCookie() {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : ""
  return `chef_master_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}`
}

export function sessionTokenFromRequest(request) {
  const cookies = request.headers.cookie || ""
  const cookie = cookies
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("chef_master_session="))

  return cookie ? cookie.slice("chef_master_session=".length) : ""
}
