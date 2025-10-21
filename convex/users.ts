import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { error } from "console";

export const syncUser = mutation({
  args:{
    name: v.string(),
    email: v.string(),
    clerkID: v.string(),
    image: v.optional(v.string()),
  },

  handler: async(ctx, args_0) => {
    const existingUser = await ctx.db.query("users")
    .filter(q => q.eq(q.field("clerkID"), args_0.clerkID))
    .first();

    if(existingUser) return;
      
    return await ctx.db.insert("users", { ...args_0,
       role: "candidate",
    });

  },

});
 
export const getUsers = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("User is not authenticated");

    const users = await ctx.db.query("users").collect();

    return users;
  },
});

export const getUserByClerkID = query({
  args: { clerkID: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkID", args.clerkID))
      .first();


    return user;
  
  },
});