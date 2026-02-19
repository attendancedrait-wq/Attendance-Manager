import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  students: defineTable({
    usn: v.string(),
    name: v.string(),
    branch: v.string(), // "CSE", "ECE", etc.
    section: v.string(), // "A", "B", etc.
    phone: v.string(),
    password: v.string(), // In production, hash this!
    role: v.string(), // "student", "cr", "admin"
  }).index("by_usn", ["usn"]),

  classes: defineTable({
    subject: v.string(),
    time: v.string(),
    section: v.string(),
    // We can use the document ID as the classId
  }),

  classStatuses: defineTable({
    classId: v.id("classes"),
    date: v.string(), // YYYY-MM-DD
    status: v.string(), // "normal", "cancelled", "swapped", "delayed"
    swappedTo: v.optional(v.string()),
    delayedTime: v.optional(v.string()),
  }).index("by_class_date", ["classId", "date"]),

  attendance: defineTable({
    usn: v.string(),
    classId: v.id("classes"),
    date: v.string(),
    present: v.boolean(),
  }).index("by_student_class_date", ["usn", "classId", "date"]),
});
