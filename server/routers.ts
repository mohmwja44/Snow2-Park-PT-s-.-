import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import {
  getEmployeeByIbsId,
  createOrUpdateEmployee,
  getAllEmployees,
  getShiftByEmployeeId,
  createOrUpdateShift,
  getAllEmployeesWithShifts,
  getEmployeeById,
} from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  employees: router({
    // Login employee by IBS ID and name
    login: publicProcedure
      .input(z.object({ ibsId: z.string(), name: z.string() }))
      .mutation(async ({ input }) => {
        const employee = await createOrUpdateEmployee(input.ibsId, input.name);
        return employee;
      }),

    // Get all employees
    list: publicProcedure.query(async () => {
      return await getAllEmployees();
    }),

    // Get employee by ID
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await getEmployeeById(input.id);
      }),
  }),

  shifts: router({
    // Get shift for current employee
    getCurrent: publicProcedure
      .input(z.object({ employeeId: z.number() }))
      .query(async ({ input }) => {
        return await getShiftByEmployeeId(input.employeeId);
      }),

    // Submit or update shift for employee
    submit: publicProcedure
      .input(
        z.object({
          employeeId: z.number(),
          saturday: z.string().default("OFF"),
          sunday: z.string().default("OFF"),
          monday: z.string().default("OFF"),
          tuesday: z.string().default("OFF"),
          wednesday: z.string().default("OFF"),
          thursday: z.string().default("OFF"),
          friday: z.string().default("OFF"),
        })
      )
      .mutation(async ({ input }) => {
        const { employeeId, ...shiftData } = input;
        return await createOrUpdateShift(employeeId, shiftData);
      }),

    // Get all shifts with employee info
    getAll: publicProcedure.query(async () => {
      return await getAllEmployeesWithShifts();
    }),
  }),
});

export type AppRouter = typeof appRouter;
