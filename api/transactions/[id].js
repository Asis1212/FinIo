import { db } from '../../db/index.js';
import { transactions } from '../../db/schema.js';
import { eq } from 'drizzle-orm';

function json(data, status = 200) {
  return Response.json(data, { status });
}

function toClient(row) {
  return {
    id:               row.id,
    type:             row.type,
    amount:           parseFloat(row.amount),
    category:         row.categoryId,
    date:             row.date,
    description:      row.description,
    person:           row.person,
    paymentMethod:    row.paymentMethod,
    recurring:        row.recurring,
    installmentId:    row.installmentId    ?? null,
    installmentIndex: row.installmentIndex ?? null,
    installmentTotal: row.installmentTotal ?? null,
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
    if (!body.date || !/^\d{4}-\d{2}-\d{2}$/.test(body.date)) return json({ error: 'Invalid date' }, 400);
    await db.update(transactions).set({
      type:             body.type,
      amount:           String(amount),
      categoryId:       body.category ?? null,
      date:             body.date,
      description:      body.description ?? '',
      person:           body.person ?? null,
      paymentMethod:    body.paymentMethod ?? '',
      recurring:        body.recurring ?? false,
      installmentId:    body.installmentId    ?? null,
      installmentIndex: body.installmentIndex ?? null,
      installmentTotal: body.installmentTotal ?? null,
    }).where(eq(transactions.id, id));
    return json(toClient({ ...body, amount: String(amount), categoryId: body.category }));
  } catch (err) {
    console.error(err);
    return json({ error: 'Failed to update transaction' }, 500);
  }
}

export async function DELETE(req) {
  try {
    const id = getId(req);
    await db.delete(transactions).where(eq(transactions.id, id));
    return json({ ok: true });
  } catch (err) {
    console.error(err);
    return json({ error: 'Failed to delete transaction' }, 500);
  }
}
