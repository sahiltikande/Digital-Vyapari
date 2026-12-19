import { LOW_STOCK_KG } from '../utils/constants';
import { capitalize } from '../utils/format';

export function isLowStock(entry) {
  return (Number(entry.quantity) || 0) < LOW_STOCK_KG;
}

export function getDashboardStats(entries) {
  const totalValue = entries.reduce((sum, e) => sum + (Number(e.finalPrice) || 0), 0);
  const totalQuantity = entries.reduce((sum, e) => sum + (Number(e.quantity) || 0), 0);
  const lowStockCount = entries.filter(isLowStock).length;
  const typesCount = new Set(entries.map((e) => e.type).filter(Boolean)).size;

  return {
    totalValue,
    totalQuantity,
    lowStockCount,
    typesCount,
    totalRecords: entries.length,
  };
}

export function getQuantityByType(entries) {
  const map = new Map();
  for (const e of entries) {
    const key = e.type || 'Other';
    map.set(key, (map.get(key) || 0) + (Number(e.quantity) || 0));
  }
  return Array.from(map.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

export function getValueByType(entries) {
  const map = new Map();
  for (const e of entries) {
    const key = e.type || 'Other';
    map.set(key, (map.get(key) || 0) + (Number(e.finalPrice) || 0));
  }
  return Array.from(map.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

export function getTopProduce(entries, limit = 8) {
  const map = new Map();
  for (const e of entries) {
    const key = capitalize(e.material);
    map.set(key, (map.get(key) || 0) + (Number(e.quantity) || 0));
  }
  return Array.from(map.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
}

export function getLowStockItems(entries, limit) {
  const sorted = entries
    .filter(isLowStock)
    .sort((a, b) => a.quantity - b.quantity);
  return typeof limit === 'number' ? sorted.slice(0, limit) : sorted;
}

export function getTopSellers(entries, limit = 5) {
  return [...entries].sort((a, b) => b.quantity - a.quantity).slice(0, limit);
}

export function getSlowMovers(entries, limit = 5) {
  return [...entries].sort((a, b) => a.quantity - b.quantity).slice(0, limit);
}

export function getMostValuable(entries, limit = 5) {
  return [...entries].sort((a, b) => b.finalPrice - a.finalPrice).slice(0, limit);
}

export function getAverageRate(entries) {
  if (!entries.length) return 0;
  return entries.reduce((sum, e) => sum + (Number(e.rate) || 0), 0) / entries.length;
}
