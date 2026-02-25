import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const getUsers = query({
    args: {},
    handler: async (ctx) => {
        return await ctx.db.query("users").collect();
    },
});

export const getUserByUsn = query({
    args: { usn: v.string() },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("users")
            .withIndex("by_usn", (q) => q.eq("usn", args.usn))
            .first();
    },
});

export const login = mutation({
    args: { usn: v.string(), password: v.string() },
    handler: async (ctx, args) => {
        const user = await ctx.db
            .query("users")
            .withIndex("by_usn", (q) => q.eq("usn", args.usn))
            .first();

        if (user && user.password === args.password) {
            return user;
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
            .query("users")
            .withIndex("by_usn", (q) => q.eq("usn", args.usn))
            .first();

        if (existing) return null; // Already exists

        const newUserId = await ctx.db.insert("users", {
            ...args,
            role: "student",
        });
        return newUserId;
    },
});

export const updateRole = mutation({
    args: { usn: v.string(), role: v.string() },
    handler: async (ctx, args) => {
        const user = await ctx.db
            .query("users")
            .withIndex("by_usn", (q) => q.eq("usn", args.usn))
            .first();

        if (!user) return false;

        await ctx.db.patch(user._id, { role: args.role });
        return true;
    },
});

export const getCRsForSection = query({
    args: { section: v.string() },
    handler: async (ctx, args) => {
        const allUsers = await ctx.db.query("users").collect();
        // Filtering in memory for simplicity as we don't have a compound index on section+role yet
        return allUsers.filter(
            (s) => s.section === args.section && s.role === "cr"
        );
    },
});
