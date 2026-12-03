import { db } from '../../db/index.js';
import { transactions } from '../../db/schema.js';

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

export async function GET() {
  try {
    const rows = await db.select().from(transactions).orderBy(transactions.date);
    return json(rows.map(toClient));
  } catch (err) {
    console.error(err);
    return json({ error: 'Failed to fetch transactions' }, 500);
  }
}

export async function POST(req) {
  try {
    const body = await req.json();

    if (!body.id || typeof body.id !== 'string') return json({ error: 'Invalid id' }, 400);
    if (body.type !== 'income' && body.type !== 'expense') return json({ error: 'Invalid type' }, 400);
    const amount = parseFloat(body.amount);
    if (isNaN(amount) || amount < 0) return json({ error: 'Invalid amount' }, 400);
    if (!body.date || !/^\d{4}-\d{2}-\d{2}$/.test(body.date)) return json({ error: 'Invalid date' }, 400);

    await db.insert(transactions).values({
      id:               body.id,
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
      createdAt:        new Date(),
    }).onConflictDoUpdate({
      target: transactions.id,
      set: {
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
      },
    });
    return json(toClient({ ...body, amount: String(amount), categoryId: body.category }), 201);
  } catch (err) {
    console.error(err);
    return json({ error: 'Failed to save transaction' }, 500);
  }
}
