import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, employees, shifts, type Employee, type Shift, type InsertShift } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============================================
// EMPLOYEE QUERIES
// ============================================

export async function getEmployeeByIbsId(ibsId: string): Promise<Employee | undefined> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get employee: database not available");
    return undefined;
  }

  const result = await db.select().from(employees).where(eq(employees.ibsId, ibsId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getEmployeeById(id: number): Promise<Employee | undefined> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get employee: database not available");
    return undefined;
  }

  const result = await db.select().from(employees).where(eq(employees.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllEmployees(): Promise<Employee[]> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get employees: database not available");
    return [];
  }

  return await db.select().from(employees);
}

export async function createOrUpdateEmployee(ibsId: string, name: string): Promise<Employee> {
  const db = await getDb();
  if (!db) {
    throw new Error("[Database] Cannot create employee: database not available");
  }

  // Check if employee exists in database
  const existing = await getEmployeeByIbsId(ibsId);
  
  if (!existing) {
    // Employee not found in database - reject login
    throw new Error("Employee not found. Please contact administrator.");
  }
  
  // Verify the name matches (case-insensitive)
  if (existing.name.toLowerCase() !== name.toLowerCase()) {
    throw new Error("IBS ID and Name do not match. Please try again.");
  }
  
  // Update last login time
  await db.update(employees).set({ updatedAt: new Date() }).where(eq(employees.ibsId, ibsId));
  const updated = await getEmployeeByIbsId(ibsId);
  return updated!;
}

// ============================================
// SHIFT QUERIES
// ============================================

export async function getShiftByEmployeeId(employeeId: number): Promise<Shift | undefined> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get shift: database not available");
    return undefined;
  }

  const result = await db.select().from(shifts).where(eq(shifts.employeeId, employeeId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllShifts(): Promise<Shift[]> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get shifts: database not available");
    return [];
  }

  return await db.select().from(shifts);
}

export async function createOrUpdateShift(employeeId: number, shiftData: Omit<InsertShift, 'employeeId'>): Promise<Shift> {
  const db = await getDb();
  if (!db) {
    throw new Error("[Database] Cannot create/update shift: database not available");
  }

  // Check if shift exists for this employee
  const existing = await getShiftByEmployeeId(employeeId);
  
  if (existing) {
    // Update existing shift
    await db.update(shifts).set({ ...shiftData, updatedAt: new Date() }).where(eq(shifts.employeeId, employeeId));
    const updated = await getShiftByEmployeeId(employeeId);
    return updated!;
  } else {
    // Create new shift
    await db.insert(shifts).values({ employeeId, ...shiftData });
    const created = await getShiftByEmployeeId(employeeId);
    return created!;
  }
}

export async function getEmployeeWithShift(employeeId: number) {
  const employee = await getEmployeeById(employeeId);
  const shift = await getShiftByEmployeeId(employeeId);
  
  return {
    employee,
    shift,
  };
}

export async function getAllEmployeesWithShifts() {
  const allEmployees = await getAllEmployees();
  const allShifts = await getAllShifts();
  
  // Create a map of shifts by employeeId for quick lookup
  const shiftsMap = new Map(allShifts.map(s => [s.employeeId, s]));
  
  return allEmployees.map(emp => ({
    employee: emp,
    shift: shiftsMap.get(emp.id),
  }));
}
