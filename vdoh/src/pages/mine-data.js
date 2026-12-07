import { byId } from '../data/practices.js';

try {
  const list = JSON.parse(document.getElementById('minePage')?.dataset.practices || '{}');
  for (const [id, [slug, title]] of Object.entries(list)) if (!Object.hasOwn(byId, id) && typeof slug === 'string' && typeof title === 'string') byId[id] = { id, slug, title };
} catch (e) {}
