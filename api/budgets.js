import { db } from '../db/index.js';
import { budgets } from '../db/schema.js';

function json(data, status = 200) {
  return Response.json(data, { status });
}

export async function GET() {
  try {
    const rows = await db.select().from(budgets);
    const result = {};
    for (const row of rows) result[row.categoryId] = parseFloat(row.amount);
    return json(result);
  } catch (err) {
    console.error(err);
    return json({ error: 'Failed to fetch budgets' }, 500);
  }
}

export async function PUT(req) {
  try {
    const body = await req.json();
    if (typeof body !== 'object' || Array.isArray(body)) return json({ error: 'Invalid body' }, 400);
    const normalized = {};
    for (const [categoryId, amount] of Object.entries(body)) {
      const n = parseFloat(amount);
      if (isNaN(n) || n < 0) return json({ error: `Invalid amount for ${categoryId}` }, 400);
      normalized[categoryId] = n;
      await db.insert(budgets).values({
        categoryId,
        amount:    String(n),
        updatedAt: new Date(),
      }).onConflictDoUpdate({
        target: budgets.categoryId,
        set: { amount: String(n), updatedAt: new Date() },
      });
    }
    return json(normalized);
  } catch (err) {
    console.error(err);
    return json({ error: 'Failed to save budgets' }, 500);
  }
}
