import { apiRequest } from './api';

const DEMO_MATERIALS_KEY = 'dv_demo_materials_v1';
const DEMO_ORDERS_KEY = 'dv_demo_orders_v1';

function seedDemoMaterials() {
  const now = Date.now();
  const day = 86_400_000;
  return [
    {
      key: 'demo-mat-1',
      type: 'Vegetables',
      material: 'tomato',
      quantity: 145,
      rate: 28,
      finalPrice: 145 * 28,
      timestamp: now - day * 1,
      farmerName: 'Ramesh Patil',
      email: 'ramesh.patil@example.com',
      address: 'Baramati, Pune',
      status: 'active',
    },
    {
      key: 'demo-mat-2',
      type: 'Vegetables',
      material: 'onion',
      quantity: 220,
      rate: 32,
      finalPrice: 220 * 32,
      timestamp: now - day * 2,
      farmerName: 'Suresh Jadhav',
      email: '',
      address: 'Lasalgaon, Nashik',
      status: 'active',
    },
    {
      key: 'demo-mat-3',
      type: 'Fruits',
      material: 'alphonso mango',
      quantity: 64,
      rate: 180,
      finalPrice: 64 * 180,
      timestamp: now - day * 2,
      farmerName: 'Prakash Desai',
      email: '',
      address: 'Ratnagiri',
      status: 'active',
    },
    {
      key: 'demo-mat-4',
      type: 'Grains',
      material: 'wheat',
      quantity: 310,
      rate: 36,
      finalPrice: 310 * 36,
      timestamp: now - day * 3,
      farmerName: 'Mahesh Shinde',
      email: '',
      address: 'Satara',
      status: 'active',
    },
    {
      key: 'demo-mat-5',
      type: 'Sprouts',
      material: 'moong sprouts',
      quantity: 7,
      rate: 75,
      finalPrice: 7 * 75,
      timestamp: now - day * 4,
      farmerName: 'Anita Kulkarni',
      email: '',
      address: 'Khed, Pune',
      status: 'active',
    },
    {
      key: 'demo-mat-6',
      type: 'Spices',
      material: 'turmeric',
      quantity: 8,
      rate: 145,
      finalPrice: 8 * 145,
      timestamp: now - day * 5,
      farmerName: 'Vijay Pawar',
      email: '',
      address: 'Sangli',
      status: 'active',
    },
    {
      key: 'demo-mat-7',
      type: 'Dairy',
      material: 'paneer',
      quantity: 28,
      rate: 320,
      finalPrice: 28 * 320,
      timestamp: now - day * 1,
      farmerName: 'Ganesh Bhosale',
      email: '',
      address: 'Kolhapur',
      status: 'active',
    },
    {
      key: 'demo-mat-8',
      type: 'Fruits',
      material: 'pomegranate',
      quantity: 52,
      rate: 120,
      finalPrice: 52 * 120,
      timestamp: now - day * 3,
      farmerName: 'Dinesh Chavan',
      email: '',
      address: 'Solapur',
      status: 'active',
    },
  ];
}

function seedDemoOrders() {
  const now = Date.now();
  const hr = 3_600_000;
  return [
    {
      key: 'demo-ord-1',
      name: 'Shree Mart',
      address: 'Kothrud, Pune',
      material: 'tomato',
      type: 'Vegetables',
      listingKey: 'demo-mat-1',
      quantity: 25,
      rate: 28,
      total: 700,
      timestamp: now - hr * 3,
      status: 'pending',
    },
    {
      key: 'demo-ord-2',
      name: 'Fresh Basket Store',
      address: 'Baner, Pune',
      material: 'alphonso mango',
      type: 'Fruits',
      listingKey: 'demo-mat-3',
      quantity: 12,
      rate: 180,
      total: 2160,
      timestamp: now - hr * 18,
      status: 'completed',
    },
    {
      key: 'demo-ord-3',
      name: 'Om Kirana',
      address: 'Hadapsar, Pune',
      material: 'wheat',
      type: 'Grains',
      listingKey: 'demo-mat-4',
      quantity: 40,
      rate: 36,
      total: 1440,
      timestamp: now - hr * 30,
      status: 'completed',
    },
    {
      key: 'demo-ord-4',
      name: 'Sai Provisions',
      address: 'Wakad, Pune',
      material: 'turmeric',
      type: 'Spices',
      listingKey: 'demo-mat-6',
      quantity: 5,
      rate: 145,
      total: 725,
      timestamp: now - hr * 48,
      status: 'cancelled',
    },
  ];
}

function readDemoStore(key, seeder) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      const seeded = seeder();
      localStorage.setItem(key, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return seeder();
  }
}

function writeDemoStore(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export async function getMaterialData(mode) {
  if (mode === 'demo') {
    return readDemoStore(DEMO_MATERIALS_KEY, seedDemoMaterials);
  }
  return apiRequest('/api/materials');
}

export async function addMaterialEntry(mode, { name, email, address, type, material, quantity, rate }) {
  const qty = Number(quantity) || 0;
  const rt = Number(rate) || 0;

  if (mode === 'demo') {
    const list = readDemoStore(DEMO_MATERIALS_KEY, seedDemoMaterials);
    const created = {
      key: `demo-mat-${Date.now()}`,
      type,
      material: material?.trim().toLowerCase() || '',
      quantity: qty,
      rate: rt,
      finalPrice: qty * rt,
      timestamp: Date.now(),
      farmerName: name?.trim() || 'Unknown',
      email: email?.trim() || '',
      address: address?.trim() || '',
      status: 'active',
    };
    list.unshift(created);
    writeDemoStore(DEMO_MATERIALS_KEY, list);
    return created;
  }

  return apiRequest('/api/materials', {
    method: 'POST',
    body: JSON.stringify({ name, email, address, type, material, quantity: qty, rate: rt }),
  });
}

export async function getOrders(mode) {
  if (mode === 'demo') {
    const list = readDemoStore(DEMO_ORDERS_KEY, seedDemoOrders);
    return [...list].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  }
  return apiRequest('/api/orders');
}

export async function placeOrder(mode, { customerName, address, entry, quantity }) {
  const qty = Number.parseInt(quantity, 10);
  if (!qty || qty <= 0) throw new Error('Quantity must be greater than zero.');

  if (mode === 'demo') {
    const materials = readDemoStore(DEMO_MATERIALS_KEY, seedDemoMaterials);
    const idx = materials.findIndex((m) => m.key === entry.key);
    if (idx === -1) throw new Error('This listing is no longer available.');
    const available = Number(materials[idx].quantity) || 0;
    if (available < qty) throw new Error(`Only ${Math.floor(available)} kg left in stock.`);

    const remaining = available - qty;
    if (remaining <= 0) {
      materials.splice(idx, 1);
    } else {
      materials[idx] = {
        ...materials[idx],
        quantity: remaining,
        finalPrice: remaining * materials[idx].rate,
      };
    }
    writeDemoStore(DEMO_MATERIALS_KEY, materials);

    const orders = readDemoStore(DEMO_ORDERS_KEY, seedDemoOrders);
    const newOrder = {
      key: `demo-ord-${Date.now()}`,
      name: customerName,
      address,
      material: entry.material,
      type: entry.type,
      listingKey: entry.key,
      quantity: qty,
      rate: entry.rate,
      total: qty * entry.rate,
      timestamp: Date.now(),
      status: 'pending',
    };
    orders.unshift(newOrder);
    writeDemoStore(DEMO_ORDERS_KEY, orders);
    return newOrder;
  }

  return apiRequest('/api/orders', {
    method: 'POST',
    body: JSON.stringify({
      customerName,
      address,
      listingKey: entry.key,
      quantity: qty,
    }),
  });
}

export async function updateOrderStatus(mode, orderKey, status) {
  if (mode === 'demo') {
    const orders = readDemoStore(DEMO_ORDERS_KEY, seedDemoOrders);
    const updated = orders.map((o) => (o.key === orderKey ? { ...o, status } : o));
    writeDemoStore(DEMO_ORDERS_KEY, updated);
    return;
  }
  await apiRequest(`/api/orders/${encodeURIComponent(orderKey)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}
