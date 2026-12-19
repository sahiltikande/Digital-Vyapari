import { initDatabase, pool } from './db.js';

async function seed() {
  await initDatabase();

  const existingMat = await pool.query('SELECT COUNT(*)::int AS count FROM farmer_data');
  if (existingMat.rows[0].count === 0) {
    const items = [
      ['Ramesh Patil', 'ramesh.patil@example.com', 'Baramati, Pune', 'Vegetables', 'tomato', 145, 28],
      ['Suresh Jadhav', null, 'Lasalgaon, Nashik', 'Vegetables', 'onion', 220, 32],
      ['Prakash Desai', null, 'Ratnagiri', 'Fruits', 'alphonso mango', 64, 180],
      ['Mahesh Shinde', null, 'Satara', 'Grains', 'wheat', 310, 36],
      ['Anita Kulkarni', null, 'Khed, Pune', 'Sprouts', 'moong sprouts', 7, 75],
      ['Vijay Pawar', null, 'Sangli', 'Spices', 'turmeric', 8, 145],
      ['Ganesh Bhosale', null, 'Kolhapur', 'Dairy', 'paneer', 28, 320],
      ['Dinesh Chavan', null, 'Solapur', 'Fruits', 'pomegranate', 52, 120],
    ];
    for (const row of items) {
      await pool.query(
        `INSERT INTO farmer_data (name, email, address, material_type, material, quantity, rate, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, 'active')`,
        row,
      );
    }
    console.log(`[Seed] Inserted ${items.length} sample farmer_data rows.`);
  } else {
    console.log(`[Seed] farmer_data already has ${existingMat.rows[0].count} rows; skipping.`);
  }

  const existingOrd = await pool.query('SELECT COUNT(*)::int AS count FROM orders');
  if (existingOrd.rows[0].count === 0) {
    const orders = [
      ['Shree Mart', 'Kothrud, Pune', 'tomato', 'Vegetables', 25, 28, 'pending'],
      ['Fresh Basket Store', 'Baner, Pune', 'alphonso mango', 'Fruits', 12, 180, 'completed'],
      ['Om Kirana', 'Hadapsar, Pune', 'wheat', 'Grains', 40, 36, 'completed'],
      ['Sai Provisions', 'Wakad, Pune', 'turmeric', 'Spices', 5, 145, 'cancelled'],
    ];
    for (const row of orders) {
      await pool.query(
        `INSERT INTO orders (customer_name, address, material, type, quantity, rate, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        row,
      );
    }
    console.log(`[Seed] Inserted ${orders.length} sample orders rows.`);
  } else {
    console.log(`[Seed] orders already has ${existingOrd.rows[0].count} rows; skipping.`);
  }

  await pool.end();
}

seed().catch((err) => {
  console.error('[Seed] Failed:', err.message);
  process.exit(1);
});
