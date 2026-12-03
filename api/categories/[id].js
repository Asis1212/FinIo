import { db } from '../../db/index.js';
import { categories } from '../../db/schema.js';
import { eq } from 'drizzle-orm';

function json(data, status = 200) {
  return Response.json(data, { status });
}

function getId(req) {
  return new URL(req.url).pathname.split('/').filter(Boolean).pop();
}

export async function PUT(req) {
  try {
    const id   = getId(req);
    const body = await req.json();
    if (!body.label || typeof body.label !== 'string') return json({ error: 'Invalid label' }, 400);
    if (body.type !== 'income' && body.type !== 'expense') return json({ error: 'Invalid type' }, 400);
    await db.update(categories).set({
      label: body.label,
      emoji: body.emoji ?? '📦',
      type:  body.type,
    }).where(eq(categories.id, id));
    return json({ ...body, id });
  } catch (err) {
    console.error(err);
    return json({ error: 'Failed to update category' }, 500);
  }
}

export async function DELETE(req) {
  try {
    const id = getId(req);
    await db.delete(categories).where(eq(categories.id, id));
    return json({ ok: true });
  } catch (err) {
    console.error(err);
    return json({ error: 'Failed to delete category' }, 500);
  }
}
