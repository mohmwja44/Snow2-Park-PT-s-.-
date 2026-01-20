import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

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

/**
 * Employees table for shift management system
 * Stores employee information including IBS ID and name
 */
export const employees = mysqlTable("employees", {
  id: int("id").autoincrement().primaryKey(),
  ibsId: varchar("ibsId", { length: 50 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  isAdmin: int("isAdmin").default(0).notNull(), // 0 = user, 1 = admin
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Employee = typeof employees.$inferSelect;
export type InsertEmployee = typeof employees.$inferInsert;

/**
 * Shifts table for storing employee weekly shifts
 * Each shift entry contains shifts for all 7 days of the week
 */
export const shifts = mysqlTable("shifts", {
  id: int("id").autoincrement().primaryKey(),
  employeeId: int("employeeId").notNull(),
  // Days of week: Saturday, Sunday, Monday, Tuesday, Wednesday, Thursday, Friday
  saturday: varchar("saturday", { length: 20 }).default("OFF").notNull(),
  sunday: varchar("sunday", { length: 20 }).default("OFF").notNull(),
  monday: varchar("monday", { length: 20 }).default("OFF").notNull(),
  tuesday: varchar("tuesday", { length: 20 }).default("OFF").notNull(),
  wednesday: varchar("wednesday", { length: 20 }).default("OFF").notNull(),
  thursday: varchar("thursday", { length: 20 }).default("OFF").notNull(),
  friday: varchar("friday", { length: 20 }).default("OFF").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Shift = typeof shifts.$inferSelect;
export type InsertShift = typeof shifts.$inferInsert;