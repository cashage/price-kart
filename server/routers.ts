import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  products: router({
    search: publicProcedure
      .input(z.object({
        query: z.string(),
        limit: z.number().default(10),
        offset: z.number().default(0),
      }))
      .query(async ({ input }) => {
        const { searchProducts } = await import("./db");
        const results = await searchProducts(input.query, input.limit, input.offset);
        if (results.length > 0) return results;
        // fallback to mock data when DB is unavailable
        const { generateMockProducts } = await import("./mockData");
        const all = generateMockProducts(50);
        const q = input.query.toLowerCase();
        return all
          .filter(p => p.title.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q))
          .slice(input.offset, input.offset + input.limit)
          .map((p, i) => ({ id: i + 1, ...p }));
      }),
    
    getWithPrices: publicProcedure
      .input(z.object({ productId: z.number() }))
      .query(async ({ input }) => {
        const { getProductWithPrices } = await import("./db");
        const result = await getProductWithPrices(input.productId);
        if (result) return result;
        // fallback to mock data
        const { generateMockProduct, generateMockPrices } = await import("./mockData");
        return { id: input.productId, ...generateMockProduct(input.productId), prices: generateMockPrices(input.productId) };
      }),
  }),

  search: router({
    trending: publicProcedure
      .input(z.object({ limit: z.number().default(5) }))
      .query(async ({ input }) => {
        const { getTrendingSearches } = await import("./db");
        const results = await getTrendingSearches(input.limit);
        if (results.length > 0) return results;
        // fallback mock trending
        return ["iPhone", "Samsung TV", "Laptop", "Headphones", "Refrigerator"]
          .slice(0, input.limit)
          .map((query, i) => ({ id: i + 1, query, searchCount: 100 - i * 10 }));
      }),
    
    recent: protectedProcedure
      .input(z.object({ limit: z.number().default(5) }))
      .query(async ({ input, ctx }) => {
        const { getRecentSearches } = await import("./db");
        return await getRecentSearches(ctx.user.id, input.limit);
      }),
    
    addToHistory: protectedProcedure
      .input(z.object({
        query: z.string(),
        resultCount: z.number(),
      }))
      .mutation(async ({ input, ctx }) => {
        const { addSearchHistory } = await import("./db");
        await addSearchHistory(ctx.user.id, input.query, input.resultCount);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
