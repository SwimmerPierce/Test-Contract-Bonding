/**
 * File: lib/db.js
 * Description: Google Cloud Firestore (Native Mode, northamerica-northeast1 Montréal)
 *              database client and CRUD operations for contractbonding.ca lead capture
 *              and admin dashboard. Supports Cloud Run ADC, Vercel serverless JSON/base64
 *              service account credentials (GOOGLE_APPLICATION_CREDENTIALS_JSON), and an
 *              automatic local JSON fallback when running offline or when USE_LOCAL_STORE=true.
 * Dependencies: Node.js built-ins (fs, path), @google-cloud/firestore, ./env.
 * Role: Persistence layer for surety_leads and atomic numeric ID counter allocation.
 */

"use strict";

const fs = require("fs");
const path = require("path");
const { Firestore } = require("@google-cloud/firestore");
const { loadLocalEnv } = require("./env");

loadLocalEnv();

const LEADS_COLLECTION = "surety_leads";
const COUNTERS_COLLECTION = "_counters";
const LEADS_COUNTER_DOC = "surety_leads";

let firestoreInstance = null;

function isFirestoreEnabled() {
  if (String(process.env.USE_LOCAL_STORE || "").trim().toLowerCase() === "true") {
    return false;
  }
  return Boolean(
    process.env.K_SERVICE ||
      String(process.env.FIRESTORE_ENABLED || "").trim().toLowerCase() === "true" ||
      process.env.FIRESTORE_DATABASE_ID ||
      process.env.FIRESTORE_EMULATOR_HOST ||
      process.env.GOOGLE_CLOUD_PROJECT ||
      process.env.GCP_PROJECT ||
      process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON
  );
}

function getFirestore() {
  if (!isFirestoreEnabled()) return null;
  if (!firestoreInstance) {
    const options = {};
    const projectId = (
      process.env.GOOGLE_CLOUD_PROJECT ||
      process.env.GCP_PROJECT ||
      ""
    ).trim();
    if (projectId) {
      options.projectId = projectId;
    }
    const databaseId = (process.env.FIRESTORE_DATABASE_ID || "").trim();
    if (databaseId) {
      options.databaseId = databaseId;
    }
    const rawCreds = (process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON || "").trim();
    if (rawCreds) {
      try {
        const jsonText = rawCreds.startsWith("{")
          ? rawCreds
          : Buffer.from(rawCreds, "base64").toString("utf8");
        const parsedCreds = JSON.parse(jsonText);
        if (parsedCreds && parsedCreds.client_email && parsedCreds.private_key) {
          options.credentials = {
            client_email: parsedCreds.client_email,
            private_key: String(parsedCreds.private_key).replace(/\\n/g, "\n"),
          };
          if (!options.projectId && parsedCreds.project_id) {
            options.projectId = String(parsedCreds.project_id).trim();
          }
        }
      } catch (err) {
        console.error("Failed to parse GOOGLE_APPLICATION_CREDENTIALS_JSON:", err.message);
      }
    }
    firestoreInstance = new Firestore(options);
  }
  return firestoreInstance;
}

// Local JSON fallback store for offline/local testing when Firestore is not configured
const LOCAL_STORE_PATH = path.join(process.cwd(), ".local-leads.json");
let memoryLeadsStore = [];

function readLocalStore() {
  try {
    if (fs.existsSync(LOCAL_STORE_PATH)) {
      return JSON.parse(fs.readFileSync(LOCAL_STORE_PATH, "utf8"));
    }
  } catch (_) {
    // Fall back to in-memory store
  }
  return memoryLeadsStore.slice();
}

function writeLocalStore(leads) {
  memoryLeadsStore = leads.slice();
  try {
    fs.writeFileSync(LOCAL_STORE_PATH, JSON.stringify(leads, null, 2), "utf8");
  } catch (_) {
    // Ignore write errors on read-only filesystems; in-memory store remains active
  }
}

function computeCaslExpiryIso(consentTimestamp) {
  const base = consentTimestamp ? new Date(consentTimestamp) : new Date();
  const validBase = Number.isNaN(base.getTime()) ? new Date() : base;
  const expiry = new Date(validBase);
  expiry.setMonth(expiry.getMonth() + 6);
  return {
    consentIso: validBase.toISOString(),
    expiresIso: expiry.toISOString(),
  };
}

function resolveDefaultAssignedBroker(province, explicitBroker) {
  if (explicitBroker !== undefined && explicitBroker !== null && String(explicitBroker).trim() !== "") {
    return String(explicitBroker).trim();
  }
  const prov = String(province || "").trim().toUpperCase();
  if (!prov) return null;
  if (prov === "AB") return "AIC-Licensed Nexus Broker (Interim AB Routing)";
  if (prov === "BC") return "Chase Addison (Level 1 — BC)";
  return "Out-of-Province Referral Partner";
}

async function createLead(leadData) {
  const db = getFirestore();
  const referenceId =
    leadData.reference_id || `NX-${Math.floor(100000 + Math.random() * 900000)}`;

  const province = leadData.province ? String(leadData.province).trim() : null;
  const { consentIso, expiresIso } = computeCaslExpiryIso(leadData.consent_timestamp);
  const privacyConsent = Boolean(leadData.privacy_consent);
  const referralConsent =
    leadData.referral_consent !== undefined ? Boolean(leadData.referral_consent) : privacyConsent;
  const assignedBroker = resolveDefaultAssignedBroker(province, leadData.assigned_broker);

  const record = {
    reference_id: referenceId,
    lead_type: String(leadData.lead_type || "contact").trim(),
    status: String(leadData.status || "New").trim(),
    contact_name: String(leadData.contact_name || "").trim(),
    company_name: String(leadData.company_name || "").trim(),
    email: String(leadData.email || "").trim(),
    phone: String(leadData.phone || "").trim(),
    bond_type: String(leadData.bond_type || "").trim(),
    amount:
      leadData.amount !== undefined && leadData.amount !== null && leadData.amount !== ""
        ? Number(leadData.amount)
        : null,
    city: leadData.city ? String(leadData.city).trim() : null,
    province,
    years_in_business:
      leadData.years_in_business !== undefined &&
      leadData.years_in_business !== null &&
      leadData.years_in_business !== ""
        ? parseInt(leadData.years_in_business, 10)
        : null,
    business_structure: leadData.business_structure
      ? String(leadData.business_structure).trim()
      : null,
    obligee: leadData.obligee ? String(leadData.obligee).trim() : null,
    required_date: leadData.required_date ? String(leadData.required_date).trim() : null,
    financials: leadData.financials ? String(leadData.financials).trim() : null,
    prior_surety: leadData.prior_surety ? String(leadData.prior_surety).trim() : null,
    notes: leadData.notes ? String(leadData.notes).trim() : null,
    admin_notes: leadData.admin_notes ? String(leadData.admin_notes).trim() : null,
    cross_sell_insurance: Boolean(leadData.cross_sell_insurance),
    privacy_consent: privacyConsent,
    referral_consent: referralConsent,
    marketing_opt_in: Boolean(leadData.marketing_opt_in),
    consent_timestamp: consentIso,
    casl_implied_expires_at: expiresIso,
    assigned_broker: assignedBroker,
    supervising_agent: leadData.supervising_agent ? String(leadData.supervising_agent).trim() : null,
  };

  if (db) {
    const counterRef = db.collection(COUNTERS_COLLECTION).doc(LEADS_COUNTER_DOC);
    const nowIso = new Date().toISOString();

    const created = await db.runTransaction(async (tx) => {
      const counterSnap = await tx.get(counterRef);
      const current = counterSnap.exists ? Number(counterSnap.data().seq || 0) : 0;
      const nextId = current + 1;
      const docRef = db.collection(LEADS_COLLECTION).doc(String(nextId));

      const fullRecord = {
        id: nextId,
        ...record,
        created_at: nowIso,
        updated_at: nowIso,
      };

      tx.set(counterRef, { seq: nextId }, { merge: true });
      tx.set(docRef, fullRecord);
      return fullRecord;
    });

    return created;
  }

  // Fallback for local testing when Firestore is not configured
  const leads = readLocalStore();
  const nextId = leads.length > 0 ? Math.max(...leads.map((l) => l.id || 0)) + 1 : 1;
  const now = new Date().toISOString();
  const created = {
    id: nextId,
    ...record,
    created_at: now,
    updated_at: now,
  };
  leads.unshift(created);
  writeLocalStore(leads);
  return created;
}

async function listLeads() {
  const db = getFirestore();
  if (db) {
    const snapshot = await db
      .collection(LEADS_COLLECTION)
      .orderBy("created_at", "desc")
      .get();
    const leads = snapshot.docs.map((doc) => doc.data());
    leads.sort((a, b) => {
      const timeDiff = new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      if (timeDiff !== 0) return timeDiff;
      return Number(b.id || 0) - Number(a.id || 0);
    });
    return {
      leads,
      storage: "firestore-canada",
    };
  }

  return {
    leads: readLocalStore(),
    storage: "local-fallback",
  };
}

async function updateLead(id, updates) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    throw new Error("Invalid lead ID");
  }

  const db = getFirestore();
  if (db) {
    const docRef = db.collection(LEADS_COLLECTION).doc(String(numericId));
    const snap = await docRef.get();
    if (!snap.exists) return null;

    const current = snap.data();
    const patch = {
      status: updates.status !== undefined ? String(updates.status).trim() : current.status,
      admin_notes:
        updates.admin_notes !== undefined
          ? String(updates.admin_notes).trim()
          : current.admin_notes,
      assigned_broker:
        updates.assigned_broker !== undefined
          ? (String(updates.assigned_broker).trim() || null)
          : current.assigned_broker,
      supervising_agent:
        updates.supervising_agent !== undefined
          ? (String(updates.supervising_agent).trim() || null)
          : current.supervising_agent,
      updated_at: new Date().toISOString(),
    };

    await docRef.update(patch);
    return {
      ...current,
      ...patch,
    };
  }

  const leads = readLocalStore();
  const idx = leads.findIndex((l) => Number(l.id) === numericId);
  if (idx === -1) return null;
  if (updates.status !== undefined) {
    leads[idx].status = String(updates.status).trim();
  }
  if (updates.admin_notes !== undefined) {
    leads[idx].admin_notes = String(updates.admin_notes).trim();
  }
  if (updates.assigned_broker !== undefined) {
    leads[idx].assigned_broker = String(updates.assigned_broker).trim() || null;
  }
  if (updates.supervising_agent !== undefined) {
    leads[idx].supervising_agent = String(updates.supervising_agent).trim() || null;
  }
  leads[idx].updated_at = new Date().toISOString();
  writeLocalStore(leads);
  return leads[idx];
}

async function deleteLead(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    throw new Error("Invalid lead ID");
  }

  const db = getFirestore();
  if (db) {
    const docRef = db.collection(LEADS_COLLECTION).doc(String(numericId));
    const snap = await docRef.get();
    if (!snap.exists) return false;
    await docRef.delete();
    return true;
  }

  const leads = readLocalStore();
  const filtered = leads.filter((l) => Number(l.id) !== numericId);
  if (filtered.length === leads.length) return false;
  writeLocalStore(filtered);
  return true;
}

module.exports = {
  getFirestore,
  isFirestoreEnabled,
  createLead,
  listLeads,
  updateLead,
  deleteLead,
};
