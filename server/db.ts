import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, products, productPrices, searchHistory, trendingSearches } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function searchProducts(query: string, limit: number = 10, offset: number = 0) {
  const db = await getDb();
  if (!db) return [];

  // Simple search by title or brand
  const results = await db.select()
    .from(products)
    .where(
      // Using raw SQL for LIKE search
      sql`${products.title} LIKE ${`%${query}%`} OR ${products.brand} LIKE ${`%${query}%`}`
    )
    .limit(limit)
    .offset(offset);

  return results;
}

export async function getProductWithPrices(productId: number) {
  const db = await getDb();
  if (!db) return null;

  const product = await db.select()
    .from(products)
    .where(eq(products.id, productId))
    .limit(1);

  if (!product.length) return null;

  const prices = await db.select()
    .from(productPrices)
    .where(eq(productPrices.productId, productId));

  return {
    ...product[0],
    prices,
  };
}

export async function getTrendingSearches(limit: number = 5) {
  const db = await getDb();
  if (!db) return [];

  const results = await db.select()
    .from(trendingSearches)
    .orderBy(sql`${trendingSearches.searchCount} DESC`)
    .limit(limit);

  return results;
}

export async function getRecentSearches(userId: number, limit: number = 5) {
  const db = await getDb();
  if (!db) return [];

  const results = await db.select()
    .from(searchHistory)
    .where(eq(searchHistory.userId, userId))
    .orderBy(sql`${searchHistory.searchedAt} DESC`)
    .limit(limit);

  return results;
}

export async function addSearchHistory(userId: number, query: string, resultCount: number) {
  const db = await getDb();
  if (!db) return;

  await db.insert(searchHistory).values({
    userId,
    query,
    resultCount,
  });

  // Update trending searches
  const existing = await db.select()
    .from(trendingSearches)
    .where(eq(trendingSearches.query, query))
    .limit(1);

  if (existing.length > 0) {
    await db.update(trendingSearches)
      .set({ searchCount: sql`${trendingSearches.searchCount} + 1` })
      .where(eq(trendingSearches.query, query));
  } else {
    await db.insert(trendingSearches).values({
      query,
      searchCount: 1,
    });
  }
}
