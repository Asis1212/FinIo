import { db } from '../../db/index.js';
import { categories } from '../../db/schema.js';

function json(data, status = 200) {
  return Response.json(data, { status });
}

function toClient(row) {
  return {
    id:        row.id,
    label:     row.label,
    emoji:     row.emoji,
    type:      row.type,
    isDefault: row.isDefault,
    sortOrder: row.sortOrder,
  };
}

export async function GET() {
  try {
    const rows = await db.select().from(categories).orderBy(categories.sortOrder);
    return json(rows.map(toClient));
  } catch (err) {
    console.error(err);
    return json({ error: 'Failed to fetch categories' }, 500);
  }
}

export async function POST(req) {
  try {
    const body = await req.json();

    if (!body.id || typeof body.id !== 'string') return json({ error: 'Invalid id' }, 400);
    if (!body.label || typeof body.label !== 'string') return json({ error: 'Invalid label' }, 400);
    if (body.type !== 'income' && body.type !== 'expense') return json({ error: 'Invalid type' }, 400);

    await db.insert(categories).values({
      id:        body.id,
      label:     body.label,
      emoji:     body.emoji ?? '📦',
      type:      body.type,
      isDefault: body.isDefault ?? false,
      sortOrder: body.sortOrder ?? 99,
    }).onConflictDoUpdate({
      target: categories.id,
      set: { label: body.label, emoji: body.emoji ?? '📦', type: body.type },
    });
    return json(toClient(body), 201);
  } catch (err) {
    console.error(err);
    return json({ error: 'Failed to save category' }, 500);
  }
}
