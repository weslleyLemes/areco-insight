import { describe, expect, it } from 'vitest';
import { validateSql, withResultLimit } from '../src/lib/sqlSecurity';

describe('SQL security validation', () => {
  it('accepts a simple SELECT on an allowed table', () => {
    const result = validateSql('SELECT name, city FROM customers ORDER BY name LIMIT 20', 'analyst');
    expect(result.valid).toBe(true);
    expect(result.tables).toEqual(['customers']);
  });
  it('accepts a qualified join between allowed tables', () => {
    const result = validateSql('SELECT c.name, SUM(o.total) AS revenue FROM customers c JOIN orders o ON o.customer_id = c.id GROUP BY c.id, c.name ORDER BY c.name LIMIT 10', 'analyst');
    expect(result.valid).toBe(true);
    expect(result.tables).toContain('orders');
  });
  it('blocks wildcard field selection', () => {
    expect(validateSql('SELECT * FROM customers', 'admin').valid).toBe(false);
  });
  it('blocks joins that do not match the semantic relationship catalog', () => {
    expect(validateSql('SELECT c.name FROM customers c JOIN orders o ON c.id = o.id LIMIT 10', 'admin').valid).toBe(false);
    expect(validateSql('SELECT c.name FROM customers c JOIN orders o ON o.customer_id = c.id OR 1 = 1 LIMIT 10', 'admin').valid).toBe(false);
  });
  it('adds a row limit only when the parsed query has no limit', () => {
    expect(withResultLimit('SELECT name FROM customers')).toMatch(/LIMIT 200$/);
    expect(withResultLimit('SELECT name FROM customers LIMIT 20')).toMatch(/LIMIT 20$/);
    expect(withResultLimit("SELECT 'limit' AS label FROM customers")).toMatch(/LIMIT 200$/);
  });
  it('blocks limits above 200 and negative unbounded limits', () => {
    expect(validateSql('SELECT name FROM customers LIMIT 201', 'admin').valid).toBe(false);
    expect(validateSql('SELECT name FROM customers LIMIT -1', 'admin').valid).toBe(false);
  });
  it('does not mistake keywords inside string literals for SQL commands', () => {
    expect(validateSql("SELECT 'DROP' AS label FROM customers", 'admin').valid).toBe(true);
  });
  it('blocks dangerous SQLite extension and large-allocation functions', () => {
    expect(validateSql("SELECT load_extension('x') FROM customers", 'admin').valid).toBe(false);
    expect(validateSql('SELECT randomblob(1000000) FROM customers', 'admin').valid).toBe(false);
  });
  it('blocks write statements', () => {
    expect(validateSql('DELETE FROM customers', 'admin').valid).toBe(false);
    expect(validateSql('UPDATE customers SET status = \'X\'', 'admin').valid).toBe(false);
  });
  it('blocks multiple statements', () => {
    expect(validateSql('SELECT name FROM customers; DROP TABLE customers', 'admin').valid).toBe(false);
  });
  it('blocks tables outside the analyst allowlist', () => {
    const result = validateSql('SELECT name FROM sales_channels', 'analyst');
    expect(result.valid).toBe(false);
    expect(result.errors.join(' ')).toContain('não está disponível');
  });
  it('blocks fields outside the analyst allowlist', () => {
    const result = validateSql('SELECT unit_cost FROM products', 'analyst');
    expect(result.valid).toBe(false);
    expect(result.errors.join(' ')).toContain('não está autorizado');
  });
  it('blocks subqueries and CTEs in the conservative prototype subset', () => {
    expect(validateSql('WITH recent AS (SELECT id FROM orders) SELECT id FROM recent', 'admin').valid).toBe(false);
    expect(validateSql('SELECT name FROM customers INTERSECT SELECT name FROM customers', 'admin').valid).toBe(false);
    expect(validateSql('SELECT name FROM customers WHERE id IN (SELECT customer_id FROM orders)', 'admin').valid).toBe(false);
  });
  it('rejects SELECT without a source table', () => {
    expect(validateSql('SELECT 1', 'admin').valid).toBe(false);
  });
});
