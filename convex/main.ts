import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Classes
export const getClasses = query({
    args: {},
    handler: async (ctx) => {
        return await ctx.db.query("classes").collect();
    },
});

export const getClassesBySection = query({
    args: { section: v.string() },
    handler: async (ctx, args) => {
        const classes = await ctx.db.query("classes").collect();
        return classes.filter((c) => c.section === args.section);
    },
});

// Class Statuses
export const getClassStatuses = query({
    args: {},
    handler: async (ctx) => {
        return await ctx.db.query("classStatuses").collect();
    },
});

export const updateClassStatus = mutation({
    args: {
        classId: v.id("classes"),
        date: v.string(),
        status: v.string(),
        swappedTo: v.optional(v.string()),
        delayedTime: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const existing = await ctx.db
            .query("classStatuses")
            .withIndex("by_class_date", (q) =>
                q.eq("classId", args.classId).eq("date", args.date)
            )
            .first();

        if (existing) {
            await ctx.db.patch(existing._id, {
                status: args.status,
                swappedTo: args.swappedTo,
                delayedTime: args.delayedTime,
            });
        } else {
            await ctx.db.insert("classStatuses", args);
        }
    },
});

// Attendance
export const getAttendance = query({
    args: {},
    handler: async (ctx) => {
        return await ctx.db.query("attendance").collect();
    },
});

export const markAttendance = mutation({
    args: {
        usn: v.string(),
        classId: v.id("classes"),
        date: v.string(),
        present: v.boolean(),
    },
    handler: async (ctx, args) => {
        const existing = await ctx.db
            .query("attendance")
            .withIndex("by_student_class_date", (q) =>
                q.eq("usn", args.usn).eq("classId", args.classId).eq("date", args.date)
            )
            .first();

        if (existing) {
            await ctx.db.patch(existing._id, { present: args.present });
        } else {
            await ctx.db.insert("attendance", args);
        }
    },
});
