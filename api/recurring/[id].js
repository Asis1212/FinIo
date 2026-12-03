import { db } from '../../db/index.js';
import { recurringTemplates } from '../../db/schema.js';
import { eq } from 'drizzle-orm';

function json(data, status = 200) {
  return Response.json(data, { status });
}

function toClient(row) {
  return {
    id:            row.id,
    type:          row.type,
    amount:        parseFloat(row.amount),
    category:      row.categoryId,
    description:   row.description,
    person:        row.person,
    paymentMethod: row.paymentMethod,
    recurring:     true,
  };
}

function getId(req) {
  return new URL(req.url).pathname.split('/').filter(Boolean).pop();
}

export async function PUT(req) {
  try {
    const id   = getId(req);
    const body = await req.json();
    if (body.type !== 'income' && body.type !== 'expense') return json({ error: 'Invalid type' }, 400);
    const amount = parseFloat(body.amount);
    if (isNaN(amount) || amount < 0) return json({ error: 'Invalid amount' }, 400);
    await db.update(recurringTemplates).set({
      type:          body.type,
      amount:        String(amount),
      categoryId:    body.category ?? null,
      description:   body.description ?? '',
      person:        body.person ?? null,
      paymentMethod: body.paymentMethod ?? '',
    }).where(eq(recurringTemplates.id, id));
    return json(toClient({ ...body, amount: String(amount), categoryId: body.category }));
  } catch (err) {
    console.error(err);
    return json({ error: 'Failed to update recurring template' }, 500);
  }
}

export async function DELETE(req) {
  try {
    const id = getId(req);
    await db.delete(recurringTemplates).where(eq(recurringTemplates.id, id));
    return json({ ok: true });
  } catch (err) {
    console.error(err);
    return json({ error: 'Failed to delete recurring template' }, 500);
  }
}
