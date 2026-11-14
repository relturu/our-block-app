import crypto from "node:crypto"
import path from "node:path"
import { fileURLToPath } from "node:url"
import dotenv from "dotenv"
import express from "express"
import { createServer as createViteServer } from "vite"

dotenv.config()

type OrgCategory =
  | "Business"
  | "University Organization"
  | "Nonprofit"
  | "Independent Organizer"

type VerificationStatus = "unverified" | "pending" | "verified" | "rejected"
type VerificationMethod = "email" | "university" | "manual"

interface VendorProfile {
  name: string
  orgCategory: OrgCategory
  website: string
  contactEmail: string
  bio: string
  location: string
  categories: string[]
}

interface VendorVerification {
  status: VerificationStatus
  method?: VerificationMethod
  submittedAt?: string
  verifiedAt?: string
  reviewedAt?: string
  rejectionReason?: string
  evidenceSummary?: string
  verifiedEmail?: string
}

interface VendorRecord {
  vendorId: string
  profile: VendorProfile
  verification: VendorVerification
}

interface EmailTokenRecord {
  vendorId: string
  email: string
  code: string
  token: string
  expiresAt: number
  used: boolean
}

interface StoredEvent {
  id: number
  vendorId: string
  title: string
  date: string
  time: string
  location: string
  distance: number
  tags: string[]
  organizer: string
  affiliation: string
  verified: boolean
  image: string
  description: string
  friends: string[]
  status: "draft" | "published"
  promoted?: boolean
  visibility?: "public" | "community"
  communityId?: number
}

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const EMAIL_CODE_TTL_MS = 5 * 60 * 1000

const vendorStore = new Map<string, VendorRecord>()
const emailTokenStore = new Map<string, EmailTokenRecord>()
const vendorEventsStore = new Map<number, StoredEvent>()

function getVendorId(req: express.Request): string {
  const headerId = req.header("x-vendor-id")?.trim()
  if (headerId && headerId.length >= 4 && headerId.length <= 128) {
    return headerId
  }
  return "default-vendor"
}

function getOrCreateVendor(vendorId: string): VendorRecord {
  let existing = vendorStore.get(vendorId)
  if (!existing) {
    existing = {
      vendorId,
      profile: {
        name: "Oakland Local Collective",
        orgCategory: "Business",
        website: "",
        contactEmail: "",
        bio: "Hosting neighborhood pop-ups, workshops, and community gatherings around Pittsburgh.",
        location: "Oakland",
        categories: ["Music", "Food", "Technology"],
      },
      verification: {
        status: "unverified",
      },
    }
    vendorStore.set(vendorId, existing)
  }
  return existing
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

async function startServer() {
  const app = express()
  app.use(express.json({ limit: "2mb" }))

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true })
  })

  // Get caller vendor profile, independent verification status, and events
  app.get("/api/vendor/state", (req, res) => {
    const vendorId = getVendorId(req)
    const vendor = getOrCreateVendor(vendorId)
    const callerEvents = Array.from(vendorEventsStore.values()).filter(
      (ev) => ev.vendorId === vendorId,
    )
    const publicVendorEvents = Array.from(vendorEventsStore.values()).filter(
      (ev) => ev.status === "published" && ev.visibility !== "community",
    )

    res.json({
      vendorId: vendor.vendorId,
      profile: vendor.profile,
      verification: vendor.verification,
      drafts: callerEvents.filter((ev) => ev.status === "draft"),
      publishedEvents: callerEvents.filter((ev) => ev.status === "published"),
      publicVendorEvents,
    })
  })

  // Privately update vendor/organization profile (allowed in any verification state; never changes verification status)
  app.put("/api/vendor/profile", (req, res) => {
    const vendorId = getVendorId(req)
    const vendor = getOrCreateVendor(vendorId)
    const body = req.body ?? {}

    const allowedCategories: OrgCategory[] = [
      "Business",
      "University Organization",
      "Nonprofit",
      "Independent Organizer",
    ]
    const nextCategory = allowedCategories.includes(body.orgCategory)
      ? body.orgCategory
      : vendor.profile.orgCategory

    vendor.profile = {
      name:
        typeof body.name === "string" && body.name.trim()
          ? body.name.trim()
          : vendor.profile.name,
      orgCategory: nextCategory,
      website:
        typeof body.website === "string"
          ? body.website.trim()
          : vendor.profile.website,
      contactEmail:
        typeof body.contactEmail === "string"
          ? body.contactEmail.trim()
          : vendor.profile.contactEmail,
      bio:
        typeof body.bio === "string" ? body.bio.trim() : vendor.profile.bio,
      location:
        typeof body.location === "string" && body.location.trim()
          ? body.location.trim()
          : vendor.profile.location,
      categories: Array.isArray(body.categories)
        ? body.categories.filter((c: unknown) => typeof c === "string")
        : vendor.profile.categories,
    }

    res.json({
      ok: true,
      profile: vendor.profile,
      verification: vendor.verification,
    })
  })

  // Method 1A: Request official organization email verification code/link (expires in 5 minutes; does NOT auto-verify)
  app.post("/api/vendor/verify/email/request", (req, res) => {
    const vendorId = getVendorId(req)
    const vendor = getOrCreateVendor(vendorId)
    const email = String(req.body?.email || vendor.profile.contactEmail || "").trim()

    if (!isValidEmail(email)) {
      res.status(400).json({ error: "Please enter a valid organization email address." })
      return
    }

    const code = String(crypto.randomInt(100000, 1000000))
    const token = crypto.randomBytes(12).toString("hex")
    const expiresAt = Date.now() + EMAIL_CODE_TTL_MS

    emailTokenStore.set(vendorId, {
      vendorId,
      email,
      code,
      token,
      expiresAt,
      used: false,
    })

    vendor.profile.contactEmail = email

    res.json({
      ok: true,
      email,
      expiresAt,
      demoOnly: true,
      demoCode: code,
      demoToken: token,
      verification: vendor.verification,
      message:
        "Demo mode: server generated a one-time code & link (valid for 5 minutes). No real email was sent.",
    })
  })

  // Method 1B: Validate one-time code or link token server-side with expiry check
  app.post("/api/vendor/verify/email/confirm", (req, res) => {
    const vendorId = getVendorId(req)
    const vendor = getOrCreateVendor(vendorId)
    const codeInput = String(req.body?.code || "").trim()
    const tokenInput = String(req.body?.token || "").trim()

    const record = emailTokenStore.get(vendorId)
    if (!record) {
      res.status(400).json({
        error: "No active verification code found. Please request a new code.",
      })
      return
    }
    if (record.used) {
      res.status(400).json({
        error: "This verification code has already been used. Request a new code.",
      })
      return
    }
    if (Date.now() > record.expiresAt) {
      res.status(400).json({
        error: "Verification code expired. Please request a new one-time code.",
      })
      return
    }
    const matchesCode = Boolean(codeInput) && codeInput === record.code
    const matchesToken = Boolean(tokenInput) && tokenInput === record.token
    if (!matchesCode && !matchesToken) {
      res.status(400).json({
        error: "Invalid verification code or link. Please check and try again.",
      })
      return
    }

    record.used = true
    const now = new Date().toISOString()
    vendor.verification = {
      status: "verified",
      method: "email",
      submittedAt: now,
      verifiedAt: now,
      verifiedEmail: record.email,
      evidenceSummary: `Confirmed via server-validated one-time code sent to ${record.email} (demo simulation)`,
    }

    // Update verified badge on any published events owned by this vendor
    for (const ev of vendorEventsStore.values()) {
      if (ev.vendorId === vendorId && ev.status === "published") {
        ev.verified = true
      }
    }

    res.json({
      ok: true,
      verification: vendor.verification,
    })
  })

  // Method 2: University organization verification (evidence of authorization -> Pending, NEVER auto-approved)
  app.post("/api/vendor/verify/university", (req, res) => {
    const vendorId = getVendorId(req)
    const vendor = getOrCreateVendor(vendorId)
    const universityName = String(req.body?.universityName || "").trim()
    const officerRole = String(req.body?.officerRole || "").trim()
    const documentName = String(req.body?.documentName || "").trim()
    const authorizationNote = String(req.body?.authorizationNote || "").trim()

    if (!universityName || !officerRole || !documentName) {
      res.status(400).json({
        error:
          "University name, officer/advisor role, and authorization evidence file are required.",
      })
      return
    }

    vendor.verification = {
      status: "pending",
      method: "university",
      submittedAt: new Date().toISOString(),
      evidenceSummary: `${universityName} · ${officerRole} · File: ${documentName}${authorizationNote ? ` (${authorizationNote})` : ""}`,
    }

    res.json({
      ok: true,
      verification: vendor.verification,
    })
  })

  // Method 3: Manual review without official email (-> Pending, NEVER auto-approved)
  app.post("/api/vendor/verify/manual", (req, res) => {
    const vendorId = getVendorId(req)
    const vendor = getOrCreateVendor(vendorId)
    const proofUrl = String(req.body?.proofUrl || "").trim()
    const contactInfo = String(req.body?.contactInfo || "").trim()
    const explanation = String(req.body?.explanation || "").trim()

    if (!explanation || (!proofUrl && !contactInfo)) {
      res.status(400).json({
        error:
          "Please provide an explanation and at least a public link or contact handle for review.",
      })
      return
    }

    vendor.verification = {
      status: "pending",
      method: "manual",
      submittedAt: new Date().toISOString(),
      evidenceSummary: `${proofUrl || contactInfo} · ${explanation}`,
    }

    res.json({
      ok: true,
      verification: vendor.verification,
    })
  })

  // Demo-only review simulation endpoint (explicitly labeled as demo reviewer behavior)
  app.post("/api/vendor/demo-review", (req, res) => {
    const vendorId = getVendorId(req)
    const vendor = getOrCreateVendor(vendorId)
    const decision = String(req.body?.decision || "").trim()
    const reason = String(req.body?.reason || "").trim()
    const now = new Date().toISOString()

    if (decision === "approve") {
      vendor.verification = {
        ...vendor.verification,
        status: "verified",
        method: vendor.verification.method || "manual",
        reviewedAt: now,
        verifiedAt: now,
        rejectionReason: undefined,
      }
      for (const ev of vendorEventsStore.values()) {
        if (ev.vendorId === vendorId && ev.status === "published") {
          ev.verified = true
        }
      }
    } else if (decision === "reject") {
      vendor.verification = {
        ...vendor.verification,
        status: "rejected",
        method: vendor.verification.method || "manual",
        reviewedAt: now,
        verifiedAt: undefined,
        rejectionReason:
          reason ||
          "Submitted authorization evidence could not be matched to an active organization officer or public listing.",
      }
      for (const ev of vendorEventsStore.values()) {
        if (ev.vendorId === vendorId) {
          ev.verified = false
          ev.promoted = false
        }
      }
    } else if (decision === "reset") {
      emailTokenStore.delete(vendorId)
      vendor.verification = { status: "unverified" }
      for (const ev of vendorEventsStore.values()) {
        if (ev.vendorId === vendorId) {
          ev.verified = false
          ev.promoted = false
        }
      }
    } else {
      res.status(400).json({ error: "Invalid demo review decision." })
      return
    }

    res.json({
      ok: true,
      demoOnly: true,
      verification: vendor.verification,
    })
  })

  // Save private event draft (allowed for unverified, pending, rejected, and verified vendors)
  app.post("/api/events/draft", (req, res) => {
    const vendorId = getVendorId(req)
    const vendor = getOrCreateVendor(vendorId)
    const ev = req.body ?? {}

    if (!ev.title || !ev.description || !ev.date || !ev.time || !ev.location) {
      res.status(400).json({ error: "Please complete all required event fields." })
      return
    }

    const existingId = typeof ev.id === "number" ? ev.id : null
    const existing = existingId ? vendorEventsStore.get(existingId) : undefined
    const id = existing && existing.vendorId === vendorId ? existing.id : Date.now()

    const draft: StoredEvent = {
      id,
      vendorId,
      title: String(ev.title).trim(),
      description: String(ev.description).trim(),
      date: String(ev.date).trim(),
      time: String(ev.time).trim(),
      location: String(ev.location).trim(),
      distance: typeof ev.distance === "number" ? ev.distance : 0.5,
      tags: Array.isArray(ev.tags) && ev.tags.length ? ev.tags : ["Arts"],
      organizer: String(ev.organizer || vendor.profile.name).trim(),
      affiliation: String(
        ev.affiliation || vendor.profile.location || "Pittsburgh",
      ).trim(),
      verified: false,
      image: String(ev.image || ""),
      friends: Array.isArray(ev.friends) ? ev.friends : [],
      status: "draft",
      promoted: false,
    }

    vendorEventsStore.set(id, draft)
    res.json({ ok: true, event: draft })
  })

  // Publish public event (BACKEND-ENFORCED: only verified vendors can publish public events)
  app.post("/api/events/publish", (req, res) => {
    const vendorId = getVendorId(req)
    const vendor = getOrCreateVendor(vendorId)

    if (vendor.verification.status !== "verified") {
      res.status(403).json({
        error:
          "Only verified organizations can publish public events. Save as a draft or verify your organization first.",
        code: "VERIFICATION_REQUIRED",
        verificationStatus: vendor.verification.status,
      })
      return
    }

    const body = req.body ?? {}
    const draftId = typeof body.id === "number" ? body.id : null
    const existing = draftId ? vendorEventsStore.get(draftId) : undefined

    if (existing && existing.vendorId === vendorId) {
      existing.title = String(body.title || existing.title).trim()
      existing.description = String(body.description || existing.description).trim()
      existing.date = String(body.date || existing.date).trim()
      existing.time = String(body.time || existing.time).trim()
      existing.location = String(body.location || existing.location).trim()
      existing.tags =
        Array.isArray(body.tags) && body.tags.length ? body.tags : existing.tags
      existing.affiliation = String(
        body.affiliation || existing.affiliation,
      ).trim()
      existing.image = String(body.image || existing.image)
      existing.status = "published"
      existing.verified = true
      vendorEventsStore.set(existing.id, existing)
      res.json({ ok: true, event: existing })
      return
    }

    if (
      !body.title ||
      !body.description ||
      !body.date ||
      !body.time ||
      !body.location
    ) {
      res.status(400).json({ error: "Please complete all required event fields." })
      return
    }

    const id = Date.now()
    const published: StoredEvent = {
      id,
      vendorId,
      title: String(body.title).trim(),
      description: String(body.description).trim(),
      date: String(body.date).trim(),
      time: String(body.time).trim(),
      location: String(body.location).trim(),
      distance: typeof body.distance === "number" ? body.distance : 0.5,
      tags: Array.isArray(body.tags) && body.tags.length ? body.tags : ["Arts"],
      organizer: String(body.organizer || vendor.profile.name).trim(),
      affiliation: String(
        body.affiliation || vendor.profile.location || "Pittsburgh",
      ).trim(),
      verified: true,
      image: String(body.image || ""),
      friends: Array.isArray(body.friends) ? body.friends : [],
      status: "published",
      promoted: Boolean(body.promoted),
    }

    vendorEventsStore.set(id, published)
    res.json({ ok: true, event: published })
  })

  // Promote event (BACKEND-ENFORCED: only verified vendors can promote events)
  app.post("/api/events/:id/promote", (req, res) => {
    const vendorId = getVendorId(req)
    const vendor = getOrCreateVendor(vendorId)

    if (vendor.verification.status !== "verified") {
      res.status(403).json({
        error: "Only verified organizations can promote events.",
        code: "VERIFICATION_REQUIRED",
        verificationStatus: vendor.verification.status,
      })
      return
    }

    const id = Number(req.params.id)
    const event = vendorEventsStore.get(id)
    if (!event || event.vendorId !== vendorId) {
      res.status(404).json({ error: "Event not found for this vendor." })
      return
    }
    if (event.status !== "published") {
      res.status(400).json({ error: "Publish this event before promoting it." })
      return
    }

    event.promoted = !event.promoted
    vendorEventsStore.set(id, event)
    res.json({ ok: true, event })
  })

  // Delete draft or published event
  app.delete("/api/events/:id", (req, res) => {
    const vendorId = getVendorId(req)
    const id = Number(req.params.id)
    const existing = vendorEventsStore.get(id)
    if (existing && existing.vendorId === vendorId) {
      vendorEventsStore.delete(id)
    }
    res.json({ ok: true })
  })

  if (process.env.NODE_ENV === "production") {
    const distDir = path.resolve(__dirname, "dist")
    app.use(express.static(distDir))
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"))
    })
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    })
    app.use(vite.middlewares)
  }

  const port = Number(process.env.PORT || 3000)
  app.listen(port, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${port}`)
  })
}

startServer().catch((err) => {
  console.error("Failed to start server:", err)
  process.exit(1)
})
