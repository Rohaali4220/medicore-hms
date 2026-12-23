/**
 * BaseRepository — Repository pattern base class.
 *
 * Problem this solves:
 *   The UI must not read or write storage directly (Scope rule). Scattering
 *   `localStorage.getItem('medicore.patients')` across portals would also mean
 *   that moving to a real backend (REST, Firebase) would require edits in
 *   every portal. The Repository layer hides the storage choice behind a
 *   small, stable interface — `all`, `byId`, `save`, `remove`, `replaceAll`.
 *
 *   Each repository loads a JSON seed file on first launch, then persists every
 *   change to localStorage keyed by its own storage key. Swapping the backing
 *   store (fetch to a REST API, say) means changing ONLY this base class.
 *
 * Owner: Abdullah Safdar.
 */
export class BaseRepository {
  /**
   * @param {object} opts
   * @param {string} opts.key   — localStorage key, e.g. "medicore.patients"
   * @param {Array}  opts.seed  — initial data loaded on first launch
   * @param {string} [opts.idField="id"]
   */
  constructor({ key, seed, idField = 'id' }) {
    this.key = key;
    this.idField = idField;
    this._items = this._load(seed);
  }

  _load(seed) {
    try {
      const raw = localStorage.getItem(this.key);
      if (raw) return JSON.parse(raw);
    } catch { /* fall through */ }
    this._persist(seed);
    return [...seed];
  }

  _persist(items) {
    try { localStorage.setItem(this.key, JSON.stringify(items)); }
    catch { /* storage disabled */ }
  }

  // ---- CRUD -----------------------------------------------------------------

  all() {
    return [...this._items];
  }

  byId(id) {
    return this._items.find((x) => x[this.idField] === id) ?? null;
  }

  where(predicate) {
    return this._items.filter(predicate);
  }

  save(item) {
    const idx = this._items.findIndex((x) => x[this.idField] === item[this.idField]);
    if (idx === -1) this._items.push(item);
    else            this._items[idx] = item;
    this._persist(this._items);
    return item;
  }

  remove(id) {
    const before = this._items.length;
    this._items = this._items.filter((x) => x[this.idField] !== id);
    this._persist(this._items);
    return before !== this._items.length;
  }

  replaceAll(items) {
    this._items = [...items];
    this._persist(this._items);
  }
}
