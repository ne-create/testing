import { StreamCall } from "@stream-io/video-react-sdk";
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { title } from "process";

export default defineSchema({
  users: defineTable({
    name: v.string(),
    email: v.string(),
    image: v.optional(v.string()),
    role: v.union(v.literal("candidate"), v.literal("interviewer")),
    clerkID: v.string(),
  }).index("by_clerk_id", ["clerkID"]),

  aiInterviews: defineTable({
    userId: v.string(),
    role: v.string(),
    level: v.string(),
    type: v.string(),
    techstack: v.array(v.string()),
    questions: v.array(v.string()),
    status: v.union(v.literal("pending"), v.literal("completed")),
    createdAt: v.number(),
  }).index("by_user_id", ["userId"]),

  aiFeedback: defineTable({
    interviewId: v.id("aiInterviews"),
    userId: v.string(),
    totalScore: v.number(),
    categoryScores: v.array(
      v.object({
        name: v.string(),
        score: v.number(),
        comment: v.string(),
      })
    ),
    strengths: v.array(v.string()),
    areasForImprovement: v.array(v.string()),
    finalAssessment: v.string(),
    createdAt: v.number(),
    transcript: v.array(
      v.object({
        role: v.string(),
        content: v.string(),
      })
    ),
  }).index("by_interview_id", ["interviewId"]),

  interviews: defineTable({
    title: v.string(),
    description: v.optional(v.string()),
    startTime: v.number(),
    endTime: v.optional(v.number()),
    status: v.string(),
    streamCallId: v.string(),
    candidateId: v.string(),
    interviewerIds: v.array(v.string()),
  })
    .index("by_candidate_id", ["candidateId"])
    .index("by_stream_call_id", ["streamCallId"]),

  comments: defineTable({
    content: v.string(),
    rating: v.number(),
    interviewerId: v.string(),
    interviewId: v.id("interviews"),
  }).index("by_interview_id", ["interviewId"]),

  voiceTranscript: defineTable({
    userId: v.string(),
    transcript: v.array(
      v.object({
        role: v.union(
          v.literal("user"),
          v.literal("system"),
          v.literal("assistant")
        ),
        content: v.string(),
      })
    ),
    status: v.union(
      v.literal("completed"),
      v.literal("in_progress"),
      v.literal("pending")
    ),
    createdAt: v.number(),
  }).index("by_user_id", ["userId"]),

  voiceRecordings: defineTable({
    interviewId: v.id("aiInterviews"),
    userId: v.string(),
    transcript: v.array(
      v.object({
        role: v.union(
          v.literal("user"),
          v.literal("system"),
          v.literal("assistant")
        ),
        content: v.string(),
      })
    ),
    feedback: v.optional(v.string()),
    score: v.optional(v.number()),
    createdAt: v.number(),
  }).index("by_interview_id", ["interviewId"]),
});
