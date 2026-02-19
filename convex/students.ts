import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const getStudents = query({
    args: {},
    handler: async (ctx) => {
        return await ctx.db.query("students").collect();
    },
});

export const getStudentByUsn = query({
    args: { usn: v.string() },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("students")
            .withIndex("by_usn", (q) => q.eq("usn", args.usn))
            .first();
    },
});

export const login = mutation({
    args: { usn: v.string(), password: v.string() },
    handler: async (ctx, args) => {
        const student = await ctx.db
            .query("students")
            .withIndex("by_usn", (q) => q.eq("usn", args.usn))
            .first();

        if (student && student.password === args.password) {
            return student;
        }
        return null;
    },
});

export const register = mutation({
    args: {
        usn: v.string(),
        name: v.string(),
        branch: v.string(),
        section: v.string(),
        phone: v.string(),
        password: v.string(),
    },
    handler: async (ctx, args) => {
        const existing = await ctx.db
            .query("students")
            .withIndex("by_usn", (q) => q.eq("usn", args.usn))
            .first();

        if (existing) return null; // Already exists

        const newStudentId = await ctx.db.insert("students", {
            ...args,
            role: "student",
        });
        return newStudentId;
    },
});

export const updateRole = mutation({
    args: { usn: v.string(), role: v.string() },
    handler: async (ctx, args) => {
        const student = await ctx.db
            .query("students")
            .withIndex("by_usn", (q) => q.eq("usn", args.usn))
            .first();

        if (!student) return false;

        await ctx.db.patch(student._id, { role: args.role });
        return true;
    },
});

export const getCRsForSection = query({
    args: { section: v.string() },
    handler: async (ctx, args) => {
        const allStudents = await ctx.db.query("students").collect();
        // Filtering in memory for simplicity as we don't have a compound index on section+role yet
        return allStudents.filter(
            (s) => s.section === args.section && s.role === "cr"
        );
    },
});
