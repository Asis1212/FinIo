import { db } from '../db/index.js';
import { profile } from '../db/schema.js';

function json(data, status = 200) {
  return Response.json(data, { status });
}

function toClient(row) {
  return {
    personOneName:          row.personOneName,
    personTwoName:          row.personTwoName,
    currency:               row.currency,
    personOneMonthlyIncome: row.personOneMonthlyIncome ?? '0',
    personTwoMonthlyIncome: row.personTwoMonthlyIncome ?? '0',
    monthCycleDay:          row.monthCycleDay ?? 1,
    utilities:              row.utilities ?? null,
  };
}

export async function GET() {
  try {
    const rows = await db.select().from(profile).limit(1);
    if (!rows.length) return json({ error: 'Not found' }, 404);
    return json(toClient(rows[0]));
  } catch (err) {
    console.error(err);
    return json({ error: 'Failed to fetch profile' }, 500);
  }
}

export async function PUT(req) {
  try {
    const body = await req.json();

    const cycleDay = parseInt(body.monthCycleDay, 10);
    if (isNaN(cycleDay) || cycleDay < 1 || cycleDay > 28) return json({ error: 'monthCycleDay must be 1–28' }, 400);

    const allowedCurrencies = ['ILS', 'USD', 'EUR', 'GBP'];
    if (body.currency && !allowedCurrencies.includes(body.currency)) return json({ error: 'Invalid currency' }, 400);

    await db.insert(profile).values({
      id:                     1,
      personOneName:          body.personOneName ?? '',
      personTwoName:          body.personTwoName ?? '',
      currency:               body.currency ?? 'ILS',
      personOneMonthlyIncome: String(parseFloat(body.personOneMonthlyIncome) || 0),
      personTwoMonthlyIncome: String(parseFloat(body.personTwoMonthlyIncome) || 0),
      monthCycleDay:          cycleDay,
      utilities:              body.utilities ?? null,
      updatedAt:              new Date(),
    }).onConflictDoUpdate({
      target: profile.id,
      set: {
        personOneName:          body.personOneName ?? '',
        personTwoName:          body.personTwoName ?? '',
        currency:               body.currency ?? 'ILS',
        personOneMonthlyIncome: String(parseFloat(body.personOneMonthlyIncome) || 0),
        personTwoMonthlyIncome: String(parseFloat(body.personTwoMonthlyIncome) || 0),
        monthCycleDay:          cycleDay,
        utilities:              body.utilities ?? null,
        updatedAt:              new Date(),
      },
    });
    const rows = await db.select().from(profile).limit(1);
    return json(toClient(rows[0]));
  } catch (err) {
    console.error(err);
    return json({ error: 'Failed to save profile' }, 500);
  }
}
