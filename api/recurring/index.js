import { db } from '../../db/index.js';
import { recurringTemplates } from '../../db/schema.js';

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

export async function GET() {
  try {
    const rows = await db.select().from(recurringTemplates).orderBy(recurringTemplates.createdAt);
    return json(rows.map(toClient));
  } catch (err) {
    console.error(err);
    return json({ error: 'Failed to fetch recurring templates' }, 500);
  }
}

export async function POST(req) {
  try {
    const body = await req.json();

    if (!body.id || typeof body.id !== 'string') return json({ error: 'Invalid id' }, 400);
    if (body.type !== 'income' && body.type !== 'expense') return json({ error: 'Invalid type' }, 400);
    const amount = parseFloat(body.amount);
    if (isNaN(amount) || amount < 0) return json({ error: 'Invalid amount' }, 400);

    await db.insert(recurringTemplates).values({
      id:            body.id,
      type:          body.type,
      amount:        String(amount),
      categoryId:    body.category ?? null,
      description:   body.description ?? '',
      person:        body.person ?? null,
      paymentMethod: body.paymentMethod ?? '',
      createdAt:     new Date(),
    }).onConflictDoUpdate({
      target: recurringTemplates.id,
      set: {
        type:          body.type,
        amount:        String(amount),
        categoryId:    body.category ?? null,
        description:   body.description ?? '',
        person:        body.person ?? null,
        paymentMethod: body.paymentMethod ?? '',
      },
    });
    return json(toClient({ ...body, amount: String(amount), categoryId: body.category }), 201);
  } catch (err) {
    console.error(err);
    return json({ error: 'Failed to save recurring template' }, 500);
  }
}
