import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

const COLORS = [
  "#ff3366",
  "#33ff99",
  "#33aaff",
  "#ffaa33",
  "#cc33ff",
  "#ff66cc",
  "#66ff33",
  "#3399ff",
  "#ff9933",
  "#9933ff",
  "#00eaff",
  "#ff00aa",
  "#9d4bff",
  "#00ffa2",
];

export const registerOrLogin = mutation({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const now = Date.now();

    const existing = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("userId"), args.userId))
      .first();

    if (!existing) {
      const randomColor = COLORS[Math.floor(Math.random() * COLORS.length)];

      await ctx.db.insert("users", {
        userId: args.userId,
        color: randomColor,
        createdAt: now,
        lastActive: now,
      });

      return { created: true, color: randomColor };
    }

    // Update lastActive
    await ctx.db.patch(existing._id, { lastActive: now });

    return { created: false, color: existing.color };
  },
});

export const getUserColor = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("userId"), args.userId))
      .first();

    return user?.color ?? COLORS[0];
  },
});
