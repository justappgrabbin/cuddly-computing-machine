import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  uploadScaffoldingToSynthia,
  searchScaffoldingInSynthia,
  createConsciousnessProfile,
  getConsciousnessChart,
  checkSynthiaHealth,
} from "./synthia-client";

export const appRouter = router({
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

  scaffolding: router({
    upload: protectedProcedure
      .input(z.object({
        fileName: z.string(),
        fileType: z.string(),
        fileSize: z.number(),
        content: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        try {
          // Upload to Synthia RAG system
          const result = await uploadScaffoldingToSynthia(
            input.fileName,
            input.content || '',
            {
              userId: ctx.user?.id,
              fileType: input.fileType,
              fileSize: input.fileSize,
            }
          );
          
          return {
            success: true,
            scaffoldingId: result.id,
            message: `Scaffolding "${input.fileName}" uploaded to Synthia for analysis`,
          };
        } catch (error) {
          return {
            success: false,
            error: error instanceof Error ? error.message : 'Upload failed',
          };
        }
      }),

    list: protectedProcedure
      .query(async ({ ctx }) => {
        // Query scaffolding documents for current user
        return [];
      }),

    search: protectedProcedure
      .input(z.object({
        query: z.string(),
      }))
      .query(async ({ input, ctx }) => {
        try {
          const results = await searchScaffoldingInSynthia(input.query);
          return {
            success: true,
            results,
          };
        } catch (error) {
          return {
            success: false,
            error: error instanceof Error ? error.message : 'Search failed',
            results: [],
          };
        }
      }),
  }),

  apps: router({
    list: protectedProcedure
      .query(async ({ ctx }) => {
        // TODO: Query generated apps for current user
        return [];
      }),

    launch: protectedProcedure
      .input(z.object({
        appId: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        // TODO: Launch app and return data
        return {
          success: true,
          appId: input.appId,
        };
      }),
  }),

  awareness: router({
    profile: protectedProcedure
      .query(async ({ ctx }) => {
        try {
          const chart = await getConsciousnessChart();
          return {
            success: true,
            chart,
          };
        } catch (error) {
          return null;
        }
      }),

    updateProfile: protectedProcedure
      .input(z.object({
        mindSign: z.string(),
        bodySign: z.string(),
        heartSign: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        try {
          const result = await createConsciousnessProfile(input);
          return {
            success: true,
            profileId: result.profileId,
            chart: result.chart,
            profile: input,
          };
        } catch (error) {
          return {
            success: false,
            error: error instanceof Error ? error.message : 'Profile update failed',
          };
        }
      }),
  }),

  resonance: router({
    score: protectedProcedure
      .input(z.object({
        otherUserId: z.number(),
      }))
      .query(async ({ input, ctx }) => {
        return {
          realTimeResonance: 0.85,
          reputationResonance: 0.90,
          vesselAlignment: 0.75,
          compositeScore: 0.83,
          tier: "P2P",
        };
      }),

    discover: protectedProcedure
      .query(async ({ ctx }) => {
        return [];
      }),
  }),

  health: router({
    synthia: publicProcedure
      .query(async () => {
        const isHealthy = await checkSynthiaHealth();
        return {
          synthiaHealthy: isHealthy,
          timestamp: new Date().toISOString(),
        };
      }),
  }),
});

export type AppRouter = typeof appRouter;
