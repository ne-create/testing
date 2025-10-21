import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { genAI } from "./gemini";

export const createAiInterview = mutation({
  args: {
    role: v.string(),
    level: v.string(),
    type: v.string(),
    techstack: v.array(v.string()),
    amount: v.number(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    // Generate interview questions using Google AI
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const prompt = `Prepare ${args.amount} interview questions for a ${args.level} ${args.role} position.
      The tech stack is: ${args.techstack.join(", ")}.
      The focus should be on ${args.type} questions.
      Return ONLY an array of questions in this format: ["Question 1", "Question 2"]
      Do not use special characters that might break text-to-speech.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const questions = JSON.parse(response.text());

    return await ctx.db.insert("aiInterviews", {
      userId: identity.subject,
      role: args.role,
      level: args.level,
      type: args.type,
      techstack: args.techstack,
      questions,
      status: "pending",
      createdAt: Date.now(),
    });
  },
});

export const getAiInterviewById = query({
  args: { id: v.id("aiInterviews") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    return await ctx.db.get(args.id);
  },
});

export const getMyAiInterviews = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    return await ctx.db
      .query("aiInterviews")
      .withIndex("by_user_id", (q) => q.eq("userId", identity.subject))
      .collect();
  },
});

export const submitAiInterviewFeedback = mutation({
  args: {
    interviewId: v.id("aiInterviews"),
    transcript: v.array(
      v.object({
        role: v.string(),
        content: v.string(),
      })
    ),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const formattedTranscript = args.transcript
      .map((msg) => `- ${msg.role}: ${msg.content}\n`)
      .join("");

    // Generate feedback using Google AI
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const prompt = `
      Analyze this interview transcript and provide structured feedback:
      ${formattedTranscript}

      Evaluate these areas (score from 0-100):
      - Communication Skills (clarity, articulation)
      - Technical Knowledge (understanding of concepts)
      - Problem-Solving (analytical ability)
      - Cultural & Role Fit (alignment with role)
      - Confidence & Clarity (engagement level)

      Also provide:
      - Key strengths (3-5 points)
      - Areas for improvement (3-5 points)
      - Final assessment summary

      Return in this JSON format:
      {
        "totalScore": 85,
        "categoryScores": [
          {"name": "Communication Skills", "score": 90, "comment": "..."},
          ...
        ],
        "strengths": ["point1", "point2", ...],
        "areasForImprovement": ["point1", "point2", ...],
        "finalAssessment": "Overall assessment..."
      }`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const feedback = JSON.parse(response.text());

    // Update the interview status
    await ctx.db.patch(args.interviewId, { status: "completed" });

    // Create feedback record
    return await ctx.db.insert("aiFeedback", {
      interviewId: args.interviewId,
      userId: identity.subject,
      transcript: args.transcript,
      totalScore: feedback.totalScore,
      categoryScores: feedback.categoryScores,
      strengths: feedback.strengths,
      areasForImprovement: feedback.areasForImprovement,
      finalAssessment: feedback.finalAssessment,
      createdAt: Date.now(),
    });
  },
});

export const getAiInterviewFeedback = query({
  args: { interviewId: v.id("aiInterviews") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    return await ctx.db
      .query("aiFeedback")
      .withIndex("by_interview_id", (q) =>
        q.eq("interviewId", args.interviewId)
      )
      .first();
  },
});
