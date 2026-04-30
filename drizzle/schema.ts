import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, json, decimal, boolean, unique } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── AWARENESS PROFILES (Mind/Body/Heart) ───────────────────────
/**
 * Three-form awareness profile: Sidereal (Mind), Tropical (Body), Draconic (Heart)
 * Generates unique 9-dimensional signature for each user
 */
export const awarenessProfiles = mysqlTable("awareness_profiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  // Mind (Sidereal Fagen) — Cognitive architecture
  mindZodiacSign: varchar("mindZodiacSign", { length: 32 }),
  mindDegree: decimal("mindDegree", { precision: 5, scale: 2 }),
  // Body (Tropical) — Embodied dynamics
  bodyZodiacSign: varchar("bodyZodiacSign", { length: 32 }),
  bodyDegree: decimal("bodyDegree", { precision: 5, scale: 2 }),
  // Heart (Draconic True) — Emotional integration
  heartZodiacSign: varchar("heartZodiacSign", { length: 32 }),
  heartDegree: decimal("heartDegree", { precision: 5, scale: 2 }),
  // 9-dimensional signature (JSON: line, color, tone, base, degree, minute, second, axis, zodiac)
  nineSignature: json("nineSignature"),
  // Consciousness level (0-4: Mechanical, Perception, Self-model, Agency, Self-conscious)
  consciousnessLevel: int("consciousnessLevel").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AwarenessProfile = typeof awarenessProfiles.$inferSelect;
export type InsertAwarenessProfile = typeof awarenessProfiles.$inferInsert;

// ─── SCAFFOLDING DOCUMENTS ──────────────────────────────────────
/**
 * Uploaded scaffolding documents (text, JSON, HTML)
 * Analyzed by orchestrator for structural patterns
 */
export const scaffoldingDocuments = mysqlTable("scaffolding_documents", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  fileType: varchar("fileType", { length: 32 }).notNull(), // 'text', 'json', 'html', 'zip'
  s3Key: varchar("s3Key", { length: 512 }).notNull(),
  s3Url: text("s3Url"),
  fileSize: int("fileSize"),
  // Analysis results
  analysisStatus: mysqlEnum("analysisStatus", ["pending", "analyzing", "complete", "error"]).default("pending"),
  analysisResult: json("analysisResult"), // { activeGates, circuits, patterns, signature }
  // Orchestrator routing
  detectedGates: json("detectedGates"), // [10, 20, 34, 57, ...]
  detectedCircuits: json("detectedCircuits"), // ['Knowing', 'Understanding', ...]
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ScaffoldingDocument = typeof scaffoldingDocuments.$inferSelect;
export type InsertScaffoldingDocument = typeof scaffoldingDocuments.$inferInsert;

// ─── GATES (I Ching / Human Design) ─────────────────────────────
/**
 * Gate definitions (1-64) with circuit and channel assignments
 */
export const gates = mysqlTable("gates", {
  id: int("id").autoincrement().primaryKey(),
  gateNumber: int("gateNumber").notNull().unique(), // 1-64
  gateName: varchar("gateName", { length: 128 }),
  description: text("description"),
  // Circuit assignment
  circuit: mysqlEnum("circuit", ["Knowing", "Understanding", "Sensing", "Ego", "Integration"]),
  // 9-dimensional attributes
  line: int("line"), // 1-6
  color: varchar("color", { length: 32 }), // Red, Black, etc.
  tone: int("tone"), // 1-6 (layer depth)
  base: varchar("base", { length: 32 }), // Qian, Dui, Li, Zhen, Xun, Kan, Gen, Kun
  degree: int("degree"), // Coarse precision
  minute: int("minute"), // Fine precision
  second: int("second"), // Ultra-fine precision
  axis: varchar("axis", { length: 32 }), // Spatial positioning
  zodiacHouse: varchar("zodiacHouse", { length: 32 }), // Temporal positioning
  // Metadata
  isIntegrationGate: boolean("isIntegrationGate").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Gate = typeof gates.$inferSelect;
export type InsertGate = typeof gates.$inferInsert;

// ─── CIRCUITS ───────────────────────────────────────────────────
/**
 * Circuit definitions (Knowing, Understanding, Sensing, Ego, Integration)
 */
export const circuits = mysqlTable("circuits", {
  id: int("id").autoincrement().primaryKey(),
  circuitName: varchar("circuitName", { length: 64 }).notNull().unique(),
  theme: varchar("theme", { length: 128 }),
  architecture: varchar("architecture", { length: 64 }), // DFF, LSM, MC, HMM, Meta-Controller
  consciousnessLevel: int("consciousnessLevel"), // 0-4
  description: text("description"),
  gateIds: json("gateIds"), // [1, 8, 14, 33, ...]
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Circuit = typeof circuits.$inferSelect;
export type InsertCircuit = typeof circuits.$inferInsert;

// ─── CHANNELS ───────────────────────────────────────────────────
/**
 * Channel definitions (connections between gates within circuits)
 */
export const channels = mysqlTable("channels", {
  id: int("id").autoincrement().primaryKey(),
  channelId: varchar("channelId", { length: 128 }).notNull().unique(), // e.g., 'knowing.inspiration'
  channelName: varchar("channelName", { length: 128 }),
  circuitId: int("circuitId").notNull(),
  gate1: int("gate1").notNull(),
  gate2: int("gate2").notNull(),
  architecture: varchar("architecture", { length: 64 }),
  description: text("description"),
  isCrossCircuit: boolean("isCrossCircuit").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Channel = typeof channels.$inferSelect;
export type InsertChannel = typeof channels.$inferInsert;

// ─── APPS (Generated Executable Apps) ───────────────────────────
/**
 * Generated executable apps from scaffolding
 * Apps are launchable mini-programs tailored to user awareness profile
 */
export const apps = mysqlTable("apps", {
  id: int("id").autoincrement().primaryKey(),
  appId: varchar("appId", { length: 128 }).notNull().unique(),
  appName: varchar("appName", { length: 255 }).notNull(),
  description: text("description"),
  // Creator & ownership
  creatorUserId: int("creatorUserId").notNull(),
  ownerUserId: int("ownerUserId"), // NULL = community app
  // Source scaffolding
  sourceScaffoldingId: int("sourceScaffoldingId"),
  // Tailoring
  tailoredForUserId: int("tailoredForUserId"), // NULL = generic
  awarenessSignature: json("awarenessSignature"), // User's 9-dimensional signature
  // Executable
  appCode: text("appCode"), // Minified app code
  appCodeS3Key: varchar("appCodeS3Key", { length: 512 }), // S3 reference
  // Metadata
  activeGates: json("activeGates"), // [10, 20, 34, 57, ...]
  activeCircuits: json("activeCircuits"), // ['Knowing', 'Integration', ...]
  version: varchar("version", { length: 32 }).default("1.0.0"),
  isPublished: boolean("isPublished").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type App = typeof apps.$inferSelect;
export type InsertApp = typeof apps.$inferInsert;

// ─── WIDGETS (Home Screen Widgets) ──────────────────────────────
/**
 * Generated widgets for home screen
 * Widgets are persistent, draggable, and data-bound
 */
export const widgets = mysqlTable("widgets", {
  id: int("id").autoincrement().primaryKey(),
  widgetId: varchar("widgetId", { length: 128 }).notNull().unique(),
  widgetName: varchar("widgetName", { length: 255 }).notNull(),
  description: text("description"),
  // Creator & ownership
  creatorUserId: int("creatorUserId").notNull(),
  ownerUserId: int("ownerUserId"), // NULL = community widget
  // Placement
  userId: int("userId").notNull(),
  homeScreenPosition: int("homeScreenPosition"), // Z-order on home screen
  positionX: decimal("positionX", { precision: 5, scale: 2 }),
  positionY: decimal("positionY", { precision: 5, scale: 2 }),
  width: decimal("width", { precision: 5, scale: 2 }),
  height: decimal("height", { precision: 5, scale: 2 }),
  // Source scaffolding
  sourceScaffoldingId: int("sourceScaffoldingId"),
  // Tailoring
  tailoredForUserId: int("tailoredForUserId"), // NULL = generic
  awarenessSignature: json("awarenessSignature"),
  // Executable
  widgetCode: text("widgetCode"),
  widgetCodeS3Key: varchar("widgetCodeS3Key", { length: 512 }),
  // Metadata
  activeGates: json("activeGates"),
  activeCircuits: json("activeCircuits"),
  isVisible: boolean("isVisible").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Widget = typeof widgets.$inferSelect;
export type InsertWidget = typeof widgets.$inferInsert;

// ─── RESONANCE PAIRS (User-to-User Connections) ──────────────────
/**
 * User-to-user resonance scores and P2P tier assignments
 */
export const resonancePairs = mysqlTable("resonance_pairs", {
  id: int("id").autoincrement().primaryKey(),
  userId1: int("userId1").notNull(),
  userId2: int("userId2").notNull(),
  // Resonance calculation
  resonanceScore: decimal("resonanceScore", { precision: 5, scale: 2 }), // 0-100
  dimensionOverlap: json("dimensionOverlap"), // { line: 0.8, color: 0.6, ... }
  // P2P tier assignment
  p2pTier: mysqlEnum("p2pTier", ["P2P", "B2P", "B2B"]),
  // Status
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ResonancePair = typeof resonancePairs.$inferSelect;
export type InsertResonancePair = typeof resonancePairs.$inferInsert;

// ─── ORCHESTRATOR LOG ───────────────────────────────────────────
/**
 * Autopoietic orchestrator execution log
 */
export const orchestratorLog = mysqlTable("orchestrator_log", {
  id: int("id").autoincrement().primaryKey(),
  eventType: mysqlEnum("eventType", ["scaffolding_analyzed", "app_generated", "widget_generated", "resonance_calculated", "profile_completed"]),
  userId: int("userId"),
  scaffoldingId: int("scaffoldingId"),
  appId: int("appId"),
  widgetId: int("widgetId"),
  // Event details
  eventData: json("eventData"),
  // Orchestrator state
  activeGates: json("activeGates"),
  activeCircuits: json("activeCircuits"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type OrchestratorLogEntry = typeof orchestratorLog.$inferSelect;
export type InsertOrchestratorLogEntry = typeof orchestratorLog.$inferInsert;