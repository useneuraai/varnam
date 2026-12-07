import fs from "fs";
import path from "path";
import { supabase, supabaseAdmin, isSupabaseConfigured } from "./supabase";
import { TEMPLATES } from "./templates";

// =====================================================================================
// DATA TYPES & INTERFACES (5 CORE RELATIONAL ENTITIES)
// =====================================================================================

export interface ProfileRecord {
  id: string; // references auth.users(id)
  email: string;
  display_name?: string;
  full_name?: string;
  avatar_url?: string;
  phone?: string;
  role?: string; // "customer" | "admin"
  created_at?: string;
  updated_at?: string;
}

export interface TemplateRecord {
  slug: string;
  name: string;
  description?: string;
  category: string;
  religion: string;
  language: string;
  price: number;
  price_inr?: number;
  thumbnail_url?: string;
  preview_music_url?: string;
  config?: Record<string, any>;
  is_active?: boolean;
}

export type InvitationStatus =
  | "draft"
  | "pending_payment"
  | "paid"
  | "published"
  | "unpublished"
  | "removed";

export interface InvitationRecord {
  id?: string;
  user_id?: string;
  template_slug: string;
  title?: string;
  slug: string;
  status?: InvitationStatus;
  content_json?: Record<string, any>;
  template_version?: string;
  revision?: number;
  is_paid: boolean;
  payment_id?: string;
  order_id?: string;
  published_at?: string | null;
  deleted_at?: string | null;

  // Relational fields for fast querying, display & templates
  bride_name: string;
  groom_name: string;
  wedding_date: string;
  wedding_venue: string;
  quote?: string;
  family_names?: string;
  rsvp_phone?: string;
  custom_message?: string;
  music_url?: string;
  bg_image_url?: string;
  slideshow_images?: string;
  dress_code?: string;
  transport_info?: string;
  scratch_enabled?: string;
  sangeet_enabled?: string;
  sangeet_date?: string;
  sangeet_venue?: string;
  reception_date?: string;
  reception_venue?: string;
  wedding_events?: string;
  gmap_coordinates?: string;
  music_enabled?: string;
  slideshow_enabled?: string;
  dress_code_enabled?: string;
  transport_enabled?: string;
  custom_sections?: string;

  created_at?: string;
  updated_at?: string;
}

export interface OrderRecord {
  id?: string;
  user_id?: string;
  invitation_id?: string;
  amount_inr: number;
  currency: string;
  status: "created" | "pending" | "paid" | "failed" | "cancelled" | "refunded";
  payment_provider: string; // 'razorpay'
  provider_order_id: string;
  provider_payment_id?: string;
  metadata?: Record<string, any>;
  created_at?: string;
  updated_at?: string;
}

export interface PaymentRecord {
  id?: string;
  order_id?: string;
  invitation_id?: string;
  invitation_slug?: string;
  user_id?: string;
  provider?: string;
  provider_order_id?: string;
  provider_payment_id?: string;
  provider_signature?: string;
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
  amount_inr?: number;
  amount?: number; // backwards compatibility
  currency?: string;
  status: string; // "captured" | "pending" | "failed"
  verified_at?: string;
  metadata?: Record<string, any>;
  created_at?: string;
  updated_at?: string;
}

export interface RsvpRecord {
  id?: string;
  invitation_id?: string;
  invitation_slug: string;
  guest_name?: string;
  name?: string; // backwards compatibility
  guest_contact?: string;
  phone?: string; // backwards compatibility
  email?: string;
  attendance_status?: "attending" | "not_attending" | "undecided";
  attendance?: string; // backwards compatibility "yes" | "no"
  guest_count: number;
  wishes?: string; // Guest wedding wishes & blessings message directly in rsvps!
  message?: string; // backwards compatibility alias
  dietary_preferences?: string;
  rsvp_token?: string;
  ip_address?: string;
  created_at?: string;
  updated_at?: string;
}

// =====================================================================================
// LOCAL MOCK STORAGE HELPERS (FOR DEV / OFFLINE FALLBACK)
// =====================================================================================

const MOCK_INVITATIONS_PATH = path.join(process.cwd(), "src", "lib", "mock-invitations.json");
const MOCK_ORDERS_PATH = path.join(process.cwd(), "src", "lib", "mock-orders.json");
const MOCK_PAYMENTS_PATH = path.join(process.cwd(), "src", "lib", "mock-payments.json");
const MOCK_RSVPS_PATH = path.join(process.cwd(), "src", "lib", "mock-rsvps.json");
const MOCK_PROFILES_PATH = path.join(process.cwd(), "src", "lib", "mock-profiles.json");

function readJsonFile<T>(filePath: string, defaultVal: T): T {
  try {
    if (!fs.existsSync(filePath)) {
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.writeFileSync(filePath, JSON.stringify(defaultVal, null, 2));
      return defaultVal;
    }
    const data = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(data || JSON.stringify(defaultVal));
  } catch (error) {
    console.error(`Error reading mock file ${filePath}:`, error);
    return defaultVal;
  }
}

function writeJsonFile<T>(filePath: string, data: T): void {
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error(`Error writing mock file ${filePath}:`, error);
  }
}

// =====================================================================================
// 1. TEMPLATES (CODE-BASED CONFIGURATION - NO DB TABLE NEEDED)
// =====================================================================================

export async function ensureTemplateExists(_templateSlug: string): Promise<void> {
  // No-op: Templates are managed entirely in code via @/lib/templates.ts
}

export async function getAllTemplates(): Promise<TemplateRecord[]> {
  return TEMPLATES.map((t) => ({
    slug: t.slug,
    name: t.name,
    description: t.description,
    category: t.category,
    religion: t.religion,
    language: t.language,
    price: t.price,
    price_inr: t.price,
    thumbnail_url: t.thumbnailUrl,
    preview_music_url: t.previewMusicUrl,
    config: { fields: t.fields },
    is_active: true,
  }));
}

export async function getTemplateBySlugFromDb(slug: string): Promise<TemplateRecord | null> {
  const local = TEMPLATES.find((t) => t.slug === slug);
  if (!local) return null;

  return {
    slug: local.slug,
    name: local.name,
    description: local.description,
    category: local.category,
    religion: local.religion,
    language: local.language,
    price: local.price,
    price_inr: local.price,
    thumbnail_url: local.thumbnailUrl,
    preview_music_url: local.previewMusicUrl,
    config: { fields: local.fields },
    is_active: true,
  };
}

// =====================================================================================
// 2. INVITATIONS DATABASE OPERATIONS
// =====================================================================================

function buildContentJson(record: Partial<InvitationRecord>): Record<string, any> {
  const chain: Record<string, any>[] = [];
  let curr = record.content_json;
  while (curr && typeof curr === "object") {
    chain.unshift(curr);
    curr = curr.content_json;
  }

  const merged: Record<string, any> = {};
  for (const obj of chain) {
    for (const [k, v] of Object.entries(obj)) {
      if (k !== "content_json" && k !== "id" && k !== "slug" && k !== "user_id" && v !== undefined && v !== null && v !== "") {
        merged[k] = v;
      }
    }
  }

  return {
    ...merged,
    bride_name: record.bride_name !== undefined && record.bride_name !== "" ? record.bride_name : merged.bride_name || "",
    groom_name: record.groom_name !== undefined && record.groom_name !== "" ? record.groom_name : merged.groom_name || "",
    wedding_date: record.wedding_date || merged.wedding_date || "",
    wedding_venue: record.wedding_venue !== undefined && record.wedding_venue !== "" ? record.wedding_venue : merged.wedding_venue || "",
    quote: record.quote !== undefined ? record.quote : merged.quote,
    family_names: record.family_names !== undefined ? record.family_names : merged.family_names,
    rsvp_phone: record.rsvp_phone !== undefined ? record.rsvp_phone : merged.rsvp_phone,
    custom_message: record.custom_message !== undefined ? record.custom_message : merged.custom_message,
    music_url: record.music_url || merged.music_url,
    bg_image_url: record.bg_image_url !== undefined ? record.bg_image_url : merged.bg_image_url,
    slideshow_images: record.slideshow_images !== undefined ? record.slideshow_images : merged.slideshow_images,
    dress_code: record.dress_code !== undefined ? record.dress_code : merged.dress_code,
    transport_info: record.transport_info !== undefined ? record.transport_info : merged.transport_info,
    scratch_enabled: record.scratch_enabled !== undefined ? record.scratch_enabled : merged.scratch_enabled,
    sangeet_enabled: record.sangeet_enabled !== undefined ? record.sangeet_enabled : merged.sangeet_enabled,
    sangeet_date: record.sangeet_date || merged.sangeet_date,
    sangeet_venue: record.sangeet_venue !== undefined ? record.sangeet_venue : merged.sangeet_venue,
    reception_date: record.reception_date || merged.reception_date,
    reception_venue: record.reception_venue !== undefined ? record.reception_venue : merged.reception_venue,
    wedding_events: record.wedding_events !== undefined ? record.wedding_events : merged.wedding_events,
    gmap_coordinates: record.gmap_coordinates !== undefined ? record.gmap_coordinates : merged.gmap_coordinates,
    music_enabled: record.music_enabled !== undefined ? record.music_enabled : merged.music_enabled,
    slideshow_enabled: record.slideshow_enabled !== undefined ? record.slideshow_enabled : merged.slideshow_enabled,
    dress_code_enabled: record.dress_code_enabled !== undefined ? record.dress_code_enabled : merged.dress_code_enabled,
    transport_enabled: record.transport_enabled !== undefined ? record.transport_enabled : merged.transport_enabled,
    custom_sections: record.custom_sections !== undefined ? record.custom_sections : merged.custom_sections,
  };
}

export function sanitizePayloadForDatabase(payload: Record<string, any>): Record<string, any> {
  const sanitized = { ...payload };

  // 1. Sanitize timestamps for PostgreSQL: never pass empty strings ""
  if (sanitized.wedding_date) {
    const d = new Date(sanitized.wedding_date);
    sanitized.wedding_date = isNaN(d.getTime())
      ? new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString()
      : d.toISOString();
  } else if ("wedding_date" in sanitized) {
    sanitized.wedding_date = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString();
  }

  if ("reception_date" in sanitized) {
    if (!sanitized.reception_date || typeof sanitized.reception_date !== "string" || !sanitized.reception_date.trim()) {
      sanitized.reception_date = null;
    } else {
      const d = new Date(sanitized.reception_date);
      sanitized.reception_date = isNaN(d.getTime()) ? null : d.toISOString();
    }
  }

  if ("sangeet_date" in sanitized) {
    if (!sanitized.sangeet_date || typeof sanitized.sangeet_date !== "string" || !sanitized.sangeet_date.trim()) {
      sanitized.sangeet_date = null;
    } else {
      const d = new Date(sanitized.sangeet_date);
      sanitized.sangeet_date = isNaN(d.getTime()) ? null : d.toISOString();
    }
  }

  if ("published_at" in sanitized) {
    if (!sanitized.published_at) {
      sanitized.published_at = null;
    } else {
      const d = new Date(sanitized.published_at);
      sanitized.published_at = isNaN(d.getTime()) ? null : d.toISOString();
    }
  }

  if ("deleted_at" in sanitized) {
    if (!sanitized.deleted_at) {
      sanitized.deleted_at = null;
    } else {
      const d = new Date(sanitized.deleted_at);
      sanitized.deleted_at = isNaN(d.getTime()) ? null : d.toISOString();
    }
  }

  // 2. Validate UUID fields for PostgreSQL Supabase
  if (isSupabaseConfigured) {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (sanitized.id !== undefined && (typeof sanitized.id !== "string" || !uuidRegex.test(sanitized.id))) {
      delete sanitized.id;
    }

    if (sanitized.user_id !== undefined && (typeof sanitized.user_id !== "string" || !uuidRegex.test(sanitized.user_id))) {
      delete sanitized.user_id;
    }
  }

  return sanitized;
}

function extractMissingColumn(error: any): string | null {
  const msg = String(error?.message || error?.details || error?.hint || "");
  const pgrstMatch = msg.match(/Could not find the '([^']+)' column/i);
  if (pgrstMatch) return pgrstMatch[1];
  const pgMatch = msg.match(/column\s+"([^"]+)"(?:\s+of\s+relation\s+"[^"]+")?\s+does\s+not\s+exist/i);
  if (pgMatch) return pgMatch[1];
  const pgDotMatch = msg.match(/column\s+[a-zA-Z0-9_]+\.([a-zA-Z0-9_]+)\s+does\s+not\s+exist/i);
  if (pgDotMatch) return pgDotMatch[1];
  return null;
}

async function runInvitationWriteWithFallback(
  exec: (payload: Record<string, any>) => PromiseLike<{ data: any; error: any }>,
  initialPayload: Record<string, any>
) {
  const payload = { ...initialPayload };
  let lastError: any = null;
  for (let attempt = 0; attempt < 12; attempt++) {
    const { data, error } = await exec(payload);
    if (!error) return data;
    lastError = error;
    const missingCol = extractMissingColumn(error);
    if (!missingCol || !(missingCol in payload) || missingCol === "slug" || missingCol === "content_json") {
      throw error;
    }
    delete payload[missingCol];
  }
  throw lastError;
}

export async function saveInvitation(record: InvitationRecord): Promise<InvitationRecord> {
  const content_json = buildContentJson(record);
  const payload = sanitizePayloadForDatabase({
    ...record,
    status: record.status || "draft",
    content_json,
    revision: record.revision || 1,
  });

  if (isSupabaseConfigured) {
    try {
      const data = await runInvitationWriteWithFallback(
        (p) => supabaseAdmin.from("invitations").insert(p).select().single(),
        payload
      );
      return mergeRecordContent(data) || data;
    } catch (error) {
      console.error("Supabase error saving invitation:", error);
      throw error;
    }
  } else {
    const db = readJsonFile<Record<string, InvitationRecord>>(MOCK_INVITATIONS_PATH, {});
    const newRecord: InvitationRecord = {
      ...(payload as InvitationRecord),
      id: record.id || `inv_${Math.random().toString(36).substring(2, 10)}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    db[record.slug] = newRecord;
    writeJsonFile(MOCK_INVITATIONS_PATH, db);
    return newRecord;
  }
}

function mergeRecordContent(record: any): InvitationRecord | null {
  if (!record) return null;
  const content = typeof record.content_json === "object" && record.content_json !== null ? record.content_json : {};
  return { ...content, ...record };
}

export async function getInvitationBySlug(slug: string): Promise<InvitationRecord | null> {
  if (isSupabaseConfigured) {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    // 1. Query by ID only if slug is a valid UUID to prevent Postgres syntax errors
    if (uuidRegex.test(slug)) {
      const { data: byId } = await supabaseAdmin
        .from("invitations")
        .select("*")
        .eq("id", slug)
        .is("deleted_at", null)
        .maybeSingle();

      if (byId) return mergeRecordContent(byId);
    }

    // 2. Query by slug
    const { data: bySlug } = await supabaseAdmin
      .from("invitations")
      .select("*")
      .eq("slug", slug)
      .is("deleted_at", null)
      .maybeSingle();

    if (bySlug) return mergeRecordContent(bySlug);

    // Fallback to local cache
    const localDb = readJsonFile<Record<string, InvitationRecord>>(MOCK_INVITATIONS_PATH, {});
    const match = localDb[slug] || Object.values(localDb).find((r) => r.id === slug);
    if (match && !match.deleted_at) return mergeRecordContent(match);
    return null;
  } else {
    const db = readJsonFile<Record<string, InvitationRecord>>(MOCK_INVITATIONS_PATH, {});
    const match = db[slug] || Object.values(db).find((r) => r.id === slug);
    if (match && !match.deleted_at) return mergeRecordContent(match);
    return null;
  }
}

/**
 * Public Invitation Reader:
 * Returns sanitized invitation ONLY if published, paid, and not deleted.
 * Strips all sensitive fields (user_id, payment_id, order_id).
 */
export async function getPublicInvitationBySlug(slug: string): Promise<Partial<InvitationRecord> | null> {
  const inv = await getInvitationBySlug(slug);
  if (!inv) return null;

  if (inv.status !== "published" || !inv.is_paid || inv.deleted_at) {
    return null;
  }

  const {
    user_id,
    payment_id,
    order_id,
    deleted_at,
    ...publicSafeInvitation
  } = inv;

  return publicSafeInvitation;
}

export async function getInvitationsByUserId(userId: string): Promise<InvitationRecord[]> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabaseAdmin
      .from("invitations")
      .select("*")
      .eq("user_id", userId)
      .is("deleted_at", null)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Supabase error fetching user invitations:", error);
      const localDb = readJsonFile<Record<string, InvitationRecord>>(MOCK_INVITATIONS_PATH, {});
      return Object.values(localDb).filter((r) => r.user_id === userId && !r.deleted_at).map(mergeRecordContent) as InvitationRecord[];
    }
    return (data || []).map(mergeRecordContent) as InvitationRecord[];
  } else {
    const db = readJsonFile<Record<string, InvitationRecord>>(MOCK_INVITATIONS_PATH, {});
    return Object.values(db).filter((r) => r.user_id === userId && !r.deleted_at).map(mergeRecordContent) as InvitationRecord[];
  }
}

export async function getAllInvitations(): Promise<InvitationRecord[]> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabaseAdmin
      .from("invitations")
      .select("*")
      .is("deleted_at", null)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Supabase error fetching all invitations:", error);
      const localDb = readJsonFile<Record<string, InvitationRecord>>(MOCK_INVITATIONS_PATH, {});
      return Object.values(localDb).filter((r) => !r.deleted_at).map(mergeRecordContent) as InvitationRecord[];
    }
    return (data || []).map(mergeRecordContent) as InvitationRecord[];
  } else {
    const db = readJsonFile<Record<string, InvitationRecord>>(MOCK_INVITATIONS_PATH, {});
    return Object.values(db).filter((r) => !r.deleted_at).map(mergeRecordContent) as InvitationRecord[];
  }
}

export async function updateInvitation(
  slug: string,
  record: Partial<InvitationRecord>
): Promise<InvitationRecord> {
  const content_json = buildContentJson(record);
  const updatePayload = sanitizePayloadForDatabase({
    ...record,
    content_json,
    updated_at: new Date().toISOString(),
  });

  if (isSupabaseConfigured) {
    try {
      const data = await runInvitationWriteWithFallback(
        (p) => supabaseAdmin.from("invitations").update(p).eq("slug", slug).select().single(),
        updatePayload
      );
      return mergeRecordContent(data) || data;
    } catch (error) {
      console.error(`Supabase error updating invitation with slug "${slug}":`, error);
      throw error;
    }
  } else {
    const db = readJsonFile<Record<string, InvitationRecord>>(MOCK_INVITATIONS_PATH, {});
    if (!db[slug]) {
      throw new Error(`Invitation with slug "${slug}" not found.`);
    }
    const currentRevision = db[slug].revision || 1;
    const nextRevision = typeof updatePayload.revision === "number" ? updatePayload.revision : currentRevision + 1;
    const updatedRecord: InvitationRecord = {
      ...db[slug],
      ...updatePayload,
      revision: nextRevision,
      updated_at: new Date().toISOString(),
    };
    db[slug] = updatedRecord;
    writeJsonFile(MOCK_INVITATIONS_PATH, db);
    return updatedRecord;
  }
}

export async function upsertInvitation(record: InvitationRecord): Promise<InvitationRecord> {
  const content_json = buildContentJson(record);
  const payload = sanitizePayloadForDatabase({
    ...record,
    status: record.status || "draft",
    content_json,
    updated_at: new Date().toISOString(),
  });

  if (isSupabaseConfigured) {
    try {
      const data = await runInvitationWriteWithFallback(
        (p) => supabaseAdmin.from("invitations").upsert(p, { onConflict: "slug" }).select().single(),
        payload
      );
      return mergeRecordContent(data) || data;
    } catch (error) {
      console.error("Supabase error upserting invitation:", error);
      throw error;
    }
  } else {
    const db = readJsonFile<Record<string, InvitationRecord>>(MOCK_INVITATIONS_PATH, {});
    const existing = db[record.slug] || {};
    const nextRevision = typeof payload.revision === "number" ? payload.revision : (existing.revision || 0) + 1;
    const newRecord: InvitationRecord = {
      ...existing,
      ...payload,
      id: record.id || existing.id || `inv_${Math.random().toString(36).substring(2, 10)}`,
      revision: nextRevision,
      created_at: existing.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    } as InvitationRecord;
    db[record.slug] = newRecord;
    writeJsonFile(MOCK_INVITATIONS_PATH, db);
    return newRecord;
  }
}

export async function publishInvitation(slug: string, userId: string): Promise<InvitationRecord> {
  const inv = await getInvitationBySlug(slug);
  if (!inv) {
    throw new Error("Invitation not found");
  }
  if (inv.user_id && inv.user_id !== userId) {
    throw new Error("Unauthorized to publish this invitation");
  }
  if (!inv.is_paid) {
    throw new Error("Cannot publish unpaid invitation. Verified payment is required.");
  }

  return updateInvitation(slug, {
    status: "published",
    published_at: new Date().toISOString(),
  });
}

export async function unpublishInvitation(slug: string, userId: string): Promise<InvitationRecord> {
  const inv = await getInvitationBySlug(slug);
  if (!inv) {
    throw new Error("Invitation not found");
  }
  if (inv.user_id && inv.user_id !== userId) {
    throw new Error("Unauthorized to unpublish this invitation");
  }

  return updateInvitation(slug, {
    status: "unpublished",
  });
}

export async function deleteInvitation(slug: string, userId?: string): Promise<boolean> {
  const inv = await getInvitationBySlug(slug);
  if (!inv) return true;

  if (userId && inv.user_id && inv.user_id !== userId) {
    throw new Error("Unauthorized to delete this invitation");
  }

  // Safety check: Paid invitations cannot be deleted! Only unpaid drafts can be deleted.
  if (inv.is_paid || inv.status === "paid" || inv.status === "published") {
    throw new Error("Paid invitations cannot be deleted. You can unpublish it to keep it private.");
  }

  if (isSupabaseConfigured) {
    // Double check that no captured payment exists in payments table
    if (inv.id) {
      const { data: paymentsById } = await supabaseAdmin
        .from("payments")
        .select("id")
        .eq("invitation_id", inv.id)
        .eq("status", "captured")
        .limit(1);

      if (paymentsById && paymentsById.length > 0) {
        throw new Error("Paid invitations cannot be deleted. A verified payment record exists.");
      }
    }

    const { data: paymentsBySlug } = await supabaseAdmin
      .from("payments")
      .select("id")
      .eq("invitation_slug", slug)
      .eq("status", "captured")
      .limit(1);

    if (paymentsBySlug && paymentsBySlug.length > 0) {
      throw new Error("Paid invitations cannot be deleted. A verified payment record exists.");
    }

    // 1. Clean up RSVPs associated with this invitation
    if (inv.id) {
      await supabaseAdmin.from("rsvps").delete().eq("invitation_id", inv.id);
    }
    await supabaseAdmin.from("rsvps").delete().eq("invitation_slug", slug);

    // 2. Clean up any unpaid draft orders
    if (inv.id) {
      await supabaseAdmin.from("orders").delete().eq("invitation_id", inv.id);
    }

    // 3. Clean up uploaded storage files in invitation-assets bucket (if any)
    try {
      const assetPathsToDelete: string[] = [];
      const extractStoragePath = (url?: string | null): string | null => {
        if (!url || typeof url !== "string") return null;
        const match = url.match(/invitation-assets\/(.+)$/);
        return match ? match[1] : null;
      };

      if (inv.bg_image_url) {
        const p = extractStoragePath(inv.bg_image_url);
        if (p) assetPathsToDelete.push(p);
      }
      if (inv.slideshow_images) {
        const urls = inv.slideshow_images.split(",").map((u) => u.trim());
        for (const u of urls) {
          const p = extractStoragePath(u);
          if (p) assetPathsToDelete.push(p);
        }
      }

      if (assetPathsToDelete.length > 0) {
        await supabaseAdmin.storage.from("invitation-assets").remove(assetPathsToDelete);
      }
    } catch (storageErr) {
      console.warn("Notice: Storage file cleanup encountered an error:", storageErr);
    }

    // 4. Hard delete the invitation row from Supabase!
    const { error } = await supabaseAdmin
      .from("invitations")
      .delete()
      .eq("slug", slug);

    if (error) {
      console.error(`Supabase error deleting invitation "${slug}":`, error);
      throw error;
    }

    // Also clean up local mock database if present
    try {
      const localDb = readJsonFile<Record<string, InvitationRecord>>(MOCK_INVITATIONS_PATH, {});
      if (localDb[slug]) {
        delete localDb[slug];
        writeJsonFile(MOCK_INVITATIONS_PATH, localDb);
      }
    } catch {}

    return true;
  } else {
    // Local / Mock Database Hard Delete
    const db = readJsonFile<Record<string, InvitationRecord>>(MOCK_INVITATIONS_PATH, {});
    if (db[slug]) {
      delete db[slug];
      writeJsonFile(MOCK_INVITATIONS_PATH, db);
    }

    // Clean up mock RSVPs
    const rsvps = readJsonFile<RsvpRecord[]>(MOCK_RSVPS_PATH, []);
    const filteredRsvps = rsvps.filter((r) => r.invitation_slug !== slug);
    writeJsonFile(MOCK_RSVPS_PATH, filteredRsvps);

    return true;
  }
}

// =====================================================================================
// 3. ORDERS & PAYMENTS DATABASE OPERATIONS
// =====================================================================================

export async function createOrder(order: OrderRecord): Promise<OrderRecord> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabaseAdmin
      .from("orders")
      .insert({
        user_id: order.user_id || null,
        invitation_id: order.invitation_id || null,
        amount_inr: order.amount_inr,
        currency: order.currency || "INR",
        status: order.status || "created",
        payment_provider: order.payment_provider || "razorpay",
        provider_order_id: order.provider_order_id,
        provider_payment_id: order.provider_payment_id || null,
        metadata: order.metadata || {},
      })
      .select()
      .single();

    if (error) {
      console.error("Supabase error creating order:", error);
      throw error;
    }
    return data;
  } else {
    const orders = readJsonFile<OrderRecord[]>(MOCK_ORDERS_PATH, []);
    const newRecord: OrderRecord = {
      ...order,
      id: order.id || `ord_${Math.random().toString(36).substring(2, 10)}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    orders.unshift(newRecord);
    writeJsonFile(MOCK_ORDERS_PATH, orders);
    return newRecord;
  }
}

export async function getOrderByProviderOrderId(providerOrderId: string): Promise<OrderRecord | null> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabaseAdmin
      .from("orders")
      .select("*")
      .eq("provider_order_id", providerOrderId)
      .maybeSingle();

    if (error || !data) return null;
    return data;
  } else {
    const orders = readJsonFile<OrderRecord[]>(MOCK_ORDERS_PATH, []);
    return orders.find((o) => o.provider_order_id === providerOrderId) || null;
  }
}

export async function updateOrderStatus(
  providerOrderId: string,
  status: OrderRecord["status"],
  providerPaymentId?: string
): Promise<void> {
  if (isSupabaseConfigured) {
    const updatePayload: Record<string, any> = {
      status,
      updated_at: new Date().toISOString(),
    };
    if (providerPaymentId) {
      updatePayload.provider_payment_id = providerPaymentId;
    }

    await supabaseAdmin
      .from("orders")
      .update(updatePayload)
      .eq("provider_order_id", providerOrderId);
  } else {
    const orders = readJsonFile<OrderRecord[]>(MOCK_ORDERS_PATH, []);
    const idx = orders.findIndex((o) => o.provider_order_id === providerOrderId);
    if (idx !== -1) {
      orders[idx].status = status;
      if (providerPaymentId) orders[idx].provider_payment_id = providerPaymentId;
      orders[idx].updated_at = new Date().toISOString();
      writeJsonFile(MOCK_ORDERS_PATH, orders);
    }
  }
}

export async function savePayment(record: PaymentRecord): Promise<PaymentRecord> {
  const amount = record.amount_inr || record.amount || 0;
  const orderId = record.provider_order_id || record.razorpay_order_id || "";
  const paymentId = record.provider_payment_id || record.razorpay_payment_id || `pay_${Date.now()}`;
  const signature = record.provider_signature || record.razorpay_signature || null;

  if (isSupabaseConfigured) {
    const { data, error } = await supabaseAdmin
      .from("payments")
      .upsert({
        order_id: record.order_id || null,
        invitation_id: record.invitation_id || null,
        invitation_slug: record.invitation_slug || null,
        user_id: record.user_id || null,
        provider: record.provider || "razorpay",
        provider_order_id: orderId,
        provider_payment_id: paymentId,
        provider_signature: signature,
        amount_inr: amount,
        currency: record.currency || "INR",
        status: record.status || "captured",
        verified_at: record.verified_at || new Date().toISOString(),
        metadata: record.metadata || {},
      }, { onConflict: "provider_payment_id" })
      .select()
      .single();

    if (error) {
      console.error("Supabase error saving payment record:", error);
      throw error;
    }
    return data;
  } else {
    const payments = readJsonFile<PaymentRecord[]>(MOCK_PAYMENTS_PATH, []);
    const existingIndex = payments.findIndex((p) => p.provider_payment_id === paymentId || p.razorpay_payment_id === paymentId);
    if (existingIndex !== -1) {
      return payments[existingIndex];
    }

    const newRecord: PaymentRecord = {
      ...record,
      id: record.id || `pay_${Math.random().toString(36).substring(2, 10)}`,
      provider_order_id: orderId,
      provider_payment_id: paymentId,
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      amount_inr: amount,
      amount,
      currency: record.currency || "INR",
      status: record.status || "captured",
      verified_at: record.verified_at || new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    payments.unshift(newRecord);
    writeJsonFile(MOCK_PAYMENTS_PATH, payments);
    return newRecord;
  }
}

export async function getPaymentsByUserId(userId: string): Promise<PaymentRecord[]> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabaseAdmin
      .from("payments")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error(`Supabase error fetching payments for user "${userId}":`, error);
      const localPayments = readJsonFile<PaymentRecord[]>(MOCK_PAYMENTS_PATH, []);
      return localPayments.filter((p) => p.user_id === userId);
    }
    return data || [];
  } else {
    const payments = readJsonFile<PaymentRecord[]>(MOCK_PAYMENTS_PATH, []);
    return payments.filter((p) => p.user_id === userId);
  }
}

export async function getAllPayments(): Promise<PaymentRecord[]> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabaseAdmin
      .from("payments")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Supabase error fetching all payments:", error);
      return readJsonFile<PaymentRecord[]>(MOCK_PAYMENTS_PATH, []);
    }
    return data || [];
  } else {
    return readJsonFile<PaymentRecord[]>(MOCK_PAYMENTS_PATH, []);
  }
}

export async function getPaymentByProviderPaymentId(paymentId: string): Promise<PaymentRecord | null> {
  if (isSupabaseConfigured) {
    const { data } = await supabaseAdmin
      .from("payments")
      .select("*")
      .or(`provider_payment_id.eq.${paymentId},razorpay_payment_id.eq.${paymentId}`)
      .maybeSingle();
    return data || null;
  } else {
    const payments = readJsonFile<PaymentRecord[]>(MOCK_PAYMENTS_PATH, []);
    return payments.find((p) => p.provider_payment_id === paymentId || p.razorpay_payment_id === paymentId) || null;
  }
}

// =====================================================================================
// 4. RSVPS & GUEST WISHES (STORED DIRECTLY IN RSVPS TABLE)
// =====================================================================================

function normalizeRsvpRecord(row: any): RsvpRecord {
  const attendanceStatus: "attending" | "not_attending" | "undecided" =
    row.attendance_status === "attending" || row.attendance_status === "not_attending" || row.attendance_status === "undecided"
      ? row.attendance_status
      : row.attendance === "no"
      ? "not_attending"
      : row.attendance === "yes"
      ? "attending"
      : "attending";
  const guestName = row.guest_name || row.name || "Guest";
  const wishes = row.wishes ?? row.message ?? undefined;
  const contact = row.guest_contact ?? row.phone ?? row.email ?? undefined;
  return {
    ...row,
    guest_name: guestName,
    name: guestName,
    guest_contact: contact,
    phone: contact,
    attendance_status: attendanceStatus,
    attendance: attendanceStatus === "not_attending" ? "no" : "yes",
    guest_count: Math.max(1, Number(row.guest_count) || 1),
    wishes,
    message: wishes,
  };
}

export async function saveRsvp(record: RsvpRecord): Promise<RsvpRecord> {
  const guestName = (record.guest_name || record.name || "Guest").trim();
  const attendanceStatus = record.attendance_status || (record.attendance === "no" ? "not_attending" : "attending");
  const legacyAttendance = attendanceStatus === "not_attending" ? "no" : "yes";
  const rawContact = record.guest_contact || record.phone || record.email || "";
  const guestContact = rawContact.trim();
  const wishesMessage = (record.wishes || record.message || "").trim();
  const rsvpToken = record.rsvp_token ? record.rsvp_token.trim() : "";
  const explicitId = record.id;

  const normalizeContact = (contact?: string) => {
    if (!contact) return "";
    const trimmed = contact.trim().toLowerCase();
    if (/^[\d\s\-\+\(\)]+$/.test(trimmed)) {
      const digits = trimmed.replace(/\D/g, "");
      return digits.length >= 10 ? digits.slice(-10) : digits;
    }
    return trimmed;
  };
  const normalizedContact = normalizeContact(guestContact);

  if (isSupabaseConfigured) {
    // 1. Identify existing RSVP record safely using select("*") (resilient to missing legacy/new columns)
    let existingId: string | null = explicitId || null;

    if (!existingId && ((normalizedContact && normalizedContact.length >= 7) || rsvpToken)) {
      try {
        const { data: existingRows } = await supabaseAdmin
          .from("rsvps")
          .select("*")
          .eq("invitation_slug", record.invitation_slug)
          .limit(100);

        if (existingRows && existingRows.length > 0) {
          if (normalizedContact && normalizedContact.length >= 7) {
            const matchByContact = existingRows.find(
              (r: any) => normalizeContact(r.guest_contact || r.phone || r.email) === normalizedContact
            );
            if (matchByContact) existingId = matchByContact.id;
          }
          if (!existingId && rsvpToken) {
            const matchByToken = existingRows.find((r: any) => r.rsvp_token && r.rsvp_token === rsvpToken);
            if (matchByToken) existingId = matchByToken.id;
          }
        }
      } catch (lookupErr) {
        console.warn("RSVP existing-record lookup skipped:", lookupErr);
      }
    }

    const executeWriteWithSchemaFallback = async (mode: "insert" | "update", targetId?: string) => {
      const stripped = new Set<string>();
      const payload: Record<string, any> = {
        ...(mode === "insert"
          ? {
              invitation_id: record.invitation_id || null,
              invitation_slug: record.invitation_slug,
            }
          : {}),
        guest_name: guestName,
        guest_contact: guestContact || null,
        attendance_status: attendanceStatus,
        guest_count: record.guest_count || 1,
        wishes: wishesMessage || null,
        message: wishesMessage || null,
        dietary_preferences: record.dietary_preferences || null,
        rsvp_token: rsvpToken || null,
        ip_address: record.ip_address || null,
        ...(mode === "update" ? { updated_at: new Date().toISOString() } : {}),
      };

      let lastError: any = null;
      for (let attempt = 0; attempt < 14; attempt++) {
        const query =
          mode === "update" && targetId
            ? supabaseAdmin.from("rsvps").update(payload).eq("id", targetId).select().single()
            : supabaseAdmin.from("rsvps").insert(payload).select().single();

        const { data, error } = await query;
        if (!error && data) {
          return normalizeRsvpRecord(data);
        }

        lastError = error;
        const missingCol = extractMissingColumn(error);
        if (!missingCol) {
          throw error;
        }

        stripped.add(missingCol);
        delete payload[missingCol];

        // Remap modern column names to legacy column aliases (or vice versa) if the alias has not been stripped
        if (missingCol === "guest_name" && !stripped.has("name")) {
          payload.name = guestName;
        } else if (missingCol === "name" && !stripped.has("guest_name")) {
          payload.guest_name = guestName;
        } else if (missingCol === "guest_contact" && !stripped.has("phone")) {
          payload.phone = guestContact || null;
        } else if (missingCol === "phone" && !stripped.has("guest_contact")) {
          payload.guest_contact = guestContact || null;
        } else if (missingCol === "attendance_status" && !stripped.has("attendance")) {
          payload.attendance = legacyAttendance;
        } else if (missingCol === "attendance" && !stripped.has("attendance_status")) {
          payload.attendance_status = attendanceStatus;
        } else if (missingCol === "wishes" && !stripped.has("message")) {
          payload.message = wishesMessage || null;
        } else if (missingCol === "message" && !stripped.has("wishes")) {
          payload.wishes = wishesMessage || null;
        }
      }
      throw lastError || new Error("Failed to save RSVP due to schema mismatch.");
    };

    // 2. If existing submission found, atomically update it (falling back to insert if update fails)
    if (existingId) {
      try {
        return await executeWriteWithSchemaFallback("update", existingId);
      } catch (updateErr) {
        console.warn("RSVP update failed, attempting fresh insert:", updateErr);
      }
    }

    // 3. Insert a fresh unique guest RSVP record
    try {
      return await executeWriteWithSchemaFallback("insert");
    } catch (error) {
      console.error("Supabase error saving RSVP:", error);
      throw error;
    }
  } else {
    const rsvps = readJsonFile<RsvpRecord[]>(MOCK_RSVPS_PATH, []);
    
    // Check for existing RSVP strictly by explicit ID, verified contact, or device session token (NEVER by name alone)
    const existingIndex = rsvps.findIndex((r) => {
      const matchesInvite = r.invitation_slug === record.invitation_slug || (record.invitation_id && r.invitation_id === record.invitation_id);
      if (!matchesInvite) return false;

      if (explicitId && r.id === explicitId) return true;
      if (normalizedContact && normalizedContact.length >= 7) {
        const existingNormalized = normalizeContact(r.guest_contact || r.phone);
        if (existingNormalized === normalizedContact) return true;
      }
      if (rsvpToken && r.rsvp_token === rsvpToken) return true;

      return false;
    });

    if (existingIndex !== -1) {
      const updatedRecord: RsvpRecord = {
        ...rsvps[existingIndex],
        ...record,
        guest_name: guestName,
        name: guestName,
        attendance_status: attendanceStatus,
        attendance: attendanceStatus === "attending" ? "yes" : "no",
        guest_count: record.guest_count || rsvps[existingIndex].guest_count || 1,
        guest_contact: guestContact || rsvps[existingIndex].guest_contact,
        phone: guestContact || rsvps[existingIndex].phone,
        wishes: wishesMessage,
        message: wishesMessage,
        dietary_preferences: record.dietary_preferences || rsvps[existingIndex].dietary_preferences,
        rsvp_token: rsvpToken || rsvps[existingIndex].rsvp_token,
        updated_at: new Date().toISOString(),
      };
      rsvps[existingIndex] = updatedRecord;
      writeJsonFile(MOCK_RSVPS_PATH, rsvps);
      return updatedRecord;
    }

    const newRecord: RsvpRecord = {
      ...record,
      id: record.id || `rsvp_${Math.random().toString(36).substring(2, 10)}`,
      guest_name: guestName,
      name: guestName,
      attendance_status: attendanceStatus,
      attendance: attendanceStatus === "attending" ? "yes" : "no",
      guest_count: record.guest_count || 1,
      guest_contact: guestContact,
      phone: guestContact,
      wishes: wishesMessage,
      message: wishesMessage,
      rsvp_token: rsvpToken || undefined,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    rsvps.unshift(newRecord);
    writeJsonFile(MOCK_RSVPS_PATH, rsvps);

    return newRecord;
  }
}

export async function getRsvpsByInvitationSlug(
  invitationIdentifier: string,
  requesterUserId?: string
): Promise<RsvpRecord[]> {
  const inv = await getInvitationBySlug(invitationIdentifier);
  if (requesterUserId) {
    if (!inv || (inv.user_id && inv.user_id !== requesterUserId)) {
      throw new Error("Unauthorized: You do not own this invitation's RSVPs");
    }
  }

  const invSlug = inv?.slug || invitationIdentifier;
  const invId = inv?.id;

  if (isSupabaseConfigured) {
    let query = supabaseAdmin
      .from("rsvps")
      .select("*")
      .order("created_at", { ascending: false });

    if (invId && invSlug) {
      query = query.or(`invitation_id.eq.${invId},invitation_slug.eq.${invSlug}`);
    } else if (invId) {
      query = query.eq("invitation_id", invId);
    } else {
      query = query.eq("invitation_slug", invSlug);
    }

    let { data, error } = await query;

    if (error && extractMissingColumn(error) === "invitation_id") {
      const retry = await supabaseAdmin
        .from("rsvps")
        .select("*")
        .eq("invitation_slug", invSlug)
        .order("created_at", { ascending: false });
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      console.error(`Supabase error fetching RSVPs for "${invitationIdentifier}":`, error);
      const localRsvps = readJsonFile<RsvpRecord[]>(MOCK_RSVPS_PATH, []);
      return localRsvps
        .filter((r) => r.invitation_slug === invSlug || (invId && r.invitation_id === invId))
        .map(normalizeRsvpRecord);
    }
    return (data || []).map(normalizeRsvpRecord);
  } else {
    const rsvps = readJsonFile<RsvpRecord[]>(MOCK_RSVPS_PATH, []);
    return rsvps
      .filter((r) => r.invitation_slug === invSlug || (invId && r.invitation_id === invId))
      .sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
  }
}

export async function deleteRsvp(id: string, requesterUserId?: string): Promise<boolean> {
  if (isSupabaseConfigured) {
    if (requesterUserId) {
      const { data: rsvp } = await supabaseAdmin
        .from("rsvps")
        .select("invitation_slug")
        .eq("id", id)
        .maybeSingle();

      if (rsvp?.invitation_slug) {
        const inv = await getInvitationBySlug(rsvp.invitation_slug);
        if (inv?.user_id && inv.user_id !== requesterUserId) {
          throw new Error("Unauthorized to delete this RSVP");
        }
      }
    }

    const { error } = await supabaseAdmin.from("rsvps").delete().eq("id", id);
    if (error) {
      console.error(`Supabase error deleting RSVP "${id}":`, error);
      throw error;
    }
    return true;
  } else {
    const rsvps = readJsonFile<RsvpRecord[]>(MOCK_RSVPS_PATH, []);
    const filtered = rsvps.filter((r) => r.id !== id);
    writeJsonFile(MOCK_RSVPS_PATH, filtered);
    return true;
  }
}

/**
 * Public Wishes Reader:
 * Pulls guest blessings directly from the `rsvps` table (columns `wishes` / `message`).
 * Strips phone, email, and guest counts to protect guest privacy.
 */
export async function getPublicWishes(
  invitationSlug: string
): Promise<{
  id?: string;
  guest_name: string;
  name: string;
  attendance: "yes" | "no";
  attendance_status: "attending" | "not_attending" | "undecided";
  wishes: string;
  message: string;
  created_at?: string;
}[]> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabaseAdmin
      .from("rsvps")
      .select("*")
      .eq("invitation_slug", invitationSlug)
      .order("created_at", { ascending: false })
      .limit(50);

    if (!error && data) {
      return data
        .filter((r: any) => (r.wishes && String(r.wishes).trim()) || (r.message && String(r.message).trim()))
        .map((r: any) => {
          const norm = normalizeRsvpRecord(r);
          const msg = (norm.wishes || norm.message || "").trim();
          return {
            id: norm.id,
            guest_name: norm.guest_name || "Guest",
            name: norm.guest_name || "Guest",
            attendance: norm.attendance_status === "not_attending" ? "no" : "yes",
            attendance_status: norm.attendance_status || "attending",
            wishes: msg,
            message: msg,
            created_at: norm.created_at,
          };
        });
    }
  }

  // Fallback to local mock RSVPs
  const rsvps = readJsonFile<RsvpRecord[]>(MOCK_RSVPS_PATH, []);
  return rsvps
    .filter((r) => r.invitation_slug === invitationSlug && ((r.wishes && r.wishes.trim()) || (r.message && r.message.trim())))
    .map((r) => {
      const norm = normalizeRsvpRecord(r);
      const msg = (norm.wishes || norm.message || "").trim();
      return {
        id: norm.id,
        guest_name: norm.guest_name || "Guest",
        name: norm.guest_name || "Guest",
        attendance: norm.attendance_status === "not_attending" ? "no" : "yes",
        attendance_status: norm.attendance_status || "attending",
        wishes: msg,
        message: msg,
        created_at: norm.created_at,
      };
    });
}

// =====================================================================================
// 5. USER PROFILES DATABASE OPERATIONS
// =====================================================================================

export async function getUserProfile(userId: string): Promise<ProfileRecord | null> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabaseAdmin
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    if (error) {
      console.error(`Supabase error fetching profile for user "${userId}":`, error);
      const profiles = readJsonFile<Record<string, ProfileRecord>>(MOCK_PROFILES_PATH, {});
      return profiles[userId] || null;
    }
    return data;
  } else {
    const profiles = readJsonFile<Record<string, ProfileRecord>>(MOCK_PROFILES_PATH, {});
    return profiles[userId] || {
      id: userId,
      email: "demo.user@varnam.com",
      full_name: "Demo User",
      role: "customer",
    };
  }
}

export async function upsertUserProfile(record: ProfileRecord): Promise<ProfileRecord> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabaseAdmin
      .from("profiles")
      .upsert(
        {
          ...record,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      )
      .select()
      .single();

    if (error) {
      console.error(`Supabase error upserting profile for user "${record.id}":`, error);
      throw error;
    }
    return data;
  } else {
    const profiles = readJsonFile<Record<string, ProfileRecord>>(MOCK_PROFILES_PATH, {});
    const updated: ProfileRecord = {
      ...profiles[record.id],
      ...record,
      updated_at: new Date().toISOString(),
    };
    profiles[record.id] = updated;
    writeJsonFile(MOCK_PROFILES_PATH, profiles);
    return updated;
  }
}
