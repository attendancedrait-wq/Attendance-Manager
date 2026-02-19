import { mutation } from "./_generated/server";
import { v } from "convex/values";

export const seed = mutation({
    args: {},
    handler: async (ctx) => {
        // Seed Students
        const students = [
            { usn: "1RV21CS001", name: "Aarav Sharma", branch: "CSE", section: "A", phone: "9876543210", password: "pass123", role: "student" },
            { usn: "1RV21CS002", name: "Priya Patel", branch: "CSE", section: "A", phone: "9876543211", password: "pass123", role: "cr" },
            { usn: "1RV21CS003", name: "Rahul Kumar", branch: "CSE", section: "A", phone: "9876543212", password: "pass123", role: "cr" },
            { usn: "1RV21CS004", name: "Sneha Reddy", branch: "CSE", section: "A", phone: "9876543213", password: "pass123", role: "student" },
            { usn: "1RV21CS005", name: "Vikram Singh", branch: "CSE", section: "B", phone: "9876543214", password: "pass123", role: "student" },
            { usn: "1RV21CS006", name: "Ananya Gupta", branch: "CSE", section: "B", phone: "9876543215", password: "pass123", role: "cr" },
            { usn: "1RV21EC001", name: "Karthik Nair", branch: "ECE", section: "A", phone: "9876543216", password: "pass123", role: "student" },
            { usn: "1RV21EC002", name: "Meera Iyer", branch: "ECE", section: "A", phone: "9876543217", password: "pass123", role: "cr" },
        ];

        for (const s of students) {
            const existing = await ctx.db.query("students").withIndex("by_usn", q => q.eq("usn", s.usn)).first();
            if (!existing) await ctx.db.insert("students", s);
        }

        // Seed Classes
        const classesData = [
            { subject: "Data Structures", time: "09:00 - 10:00", section: "A" },
            { subject: "Operating Systems", time: "10:00 - 11:00", section: "A" },
            { subject: "Database Systems", time: "11:15 - 12:15", section: "A" },
            { subject: "Computer Networks", time: "13:00 - 14:00", section: "A" },
            { subject: "Software Engineering", time: "14:00 - 15:00", section: "A" },
            { subject: "Digital Electronics", time: "09:00 - 10:00", section: "B" },
            { subject: "Signal Processing", time: "10:00 - 11:00", section: "B" },
        ];

        // Check if classes exist to avoid duplicates (naive check)
        const existingClasses = await ctx.db.query("classes").collect();
        if (existingClasses.length === 0) {
            for (const c of classesData) {
                await ctx.db.insert("classes", c);
            }
        }

        return "Seeding completed";
    },
});
