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

export const updateLocation = mutation({
  args: {
    userId: v.string(),
    lat: v.number(),
    lng: v.number(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    const existing = await ctx.db
      .query("locations")
      .filter((q) => q.eq(q.field("userId"), args.userId))
      .first();

    if (!existing) {
      // Get user to ensure they exist, create with random color if missing
      let user = await ctx.db
        .query("users")
        .filter((q) => q.eq(q.field("userId"), args.userId))
        .first();

      if (!user) {
        const randomColor = COLORS[Math.floor(Math.random() * COLORS.length)];
        await ctx.db.insert("users", {
          userId: args.userId,
          color: randomColor,
          createdAt: now,
          lastActive: now,
        });
      }

      await ctx.db.insert("locations", {
        ...args,
        updatedAt: now,
      });
      return;
    }

    await ctx.db.patch(existing._id, {
      lat: args.lat,
      lng: args.lng,
      updatedAt: now,
    });
  },
});

export const getActiveUsers = query({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const activeWindow = now - 20000;

    const locations = await ctx.db
      .query("locations")
      .filter((q) => q.gte(q.field("updatedAt"), activeWindow))
      .collect();

    return Promise.all(
      locations.map(async (loc) => {
        const user = await ctx.db
          .query("users")
          .filter((q) => q.eq(q.field("userId"), loc.userId))
          .first();

        return {
          ...loc,
          color: user?.color ?? COLORS[0],
        };
      })
    );
  },
});
