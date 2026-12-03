import initSqlJs, { type Database } from 'sql.js';
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url';

let databasePromise: Promise<Database> | null = null;
function random(seed: number) { let value = seed; return () => { value = (value * 16807) % 2147483647; return (value - 1) / 2147483646; }; }

export async function getDatabase(): Promise<Database> {
  if (!databasePromise) databasePromise = (async () => {
    const SQL = await initSqlJs({ locateFile: () => wasmUrl });
    const db = new SQL.Database();
    db.run(`
      PRAGMA foreign_keys = ON;
      CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, segment TEXT, city TEXT, state TEXT, created_at TEXT, status TEXT, total_revenue REAL DEFAULT 0);
      CREATE TABLE sales_channels (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
      CREATE TABLE categories (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
      CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, category_id INTEGER, unit_cost REAL, active INTEGER, FOREIGN KEY(category_id) REFERENCES categories(id));
      CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, order_date TEXT, status TEXT, channel_id INTEGER, total REAL, FOREIGN KEY(customer_id) REFERENCES customers(id), FOREIGN KEY(channel_id) REFERENCES sales_channels(id));
      CREATE TABLE order_items (id INTEGER PRIMARY KEY, order_id INTEGER, product_id INTEGER, quantity INTEGER, unit_price REAL, discount REAL, FOREIGN KEY(order_id) REFERENCES orders(id), FOREIGN KEY(product_id) REFERENCES products(id));
    `);
    db.run("INSERT INTO sales_channels VALUES (1,'E-commerce'),(2,'Representantes'),(3,'Loja física'),(4,'Marketplace')");
    db.run("INSERT INTO categories VALUES (1,'Tecnologia'),(2,'Escritório'),(3,'Operações'),(4,'Mobiliário')");
    const productNames = ['Notebook Pro 14','Monitor UltraWide','Teclado Mecânico','Mouse Ergonômico','Cadeira Executiva','Mesa Modular','Impressora Laser','Scanner Pro','Headset Business','Dock Station','Webcam HD','Projetor Compacto'];
    const productStmt = db.prepare('INSERT INTO products VALUES (?,?,?,?,?)');
    productNames.forEach((name, i) => productStmt.run([i + 1, name, (i % 4) + 1, 90 + i * 73, i === 10 ? 0 : 1])); productStmt.free();
    const names = ['Alvorada Sistemas','Horizonte Logística','Nexa Consultoria','Ponto Norte Varejo','Órbita Engenharia','Vértice Saúde','Cais Distribuição','Lumina Educação','Atlas Serviços','Raiz Alimentos','Prisma Indústria','Pilar Construções','Cubo Digital','Soma Energia','Trama Têxtil','Farol Transportes','Aquarela Design','Elo Farmacêutico','Viva Bem','Núcleo Tech'];
    const cities = [['Campinas','SP'],['São Paulo','SP'],['Curitiba','PR'],['Belo Horizonte','MG'],['Rio de Janeiro','RJ'],['Porto Alegre','RS'],['Goiânia','GO'],['Recife','PE']];
    const segments = ['Enterprise','Mid-market','SMB']; const rng = random(42);
    const customerStmt = db.prepare('INSERT INTO customers VALUES (?,?,?,?,?,?,?,?)');
    for (let i = 1; i <= 120; i++) { const city = cities[Math.floor(rng() * cities.length)]; customerStmt.run([i, `${names[(i - 1) % names.length]}${i > names.length ? ` ${Math.ceil(i / names.length)}` : ''}`, segments[Math.floor(rng() * 3)], city[0], city[1], `202${2 + Math.floor(rng() * 4)}-${String(1 + Math.floor(rng() * 12)).padStart(2,'0')}-15`, rng() > .08 ? 'Ativo' : 'Inativo', 0]); }
    customerStmt.free();
    const orderStmt = db.prepare('INSERT INTO orders VALUES (?,?,?,?,?,?)'); const itemStmt = db.prepare('INSERT INTO order_items VALUES (?,?,?,?,?,?)');
    const totals = new Array(121).fill(0); let itemId = 1;
    for (let i = 1; i <= 680; i++) {
      const customer = 1 + Math.floor(rng() * 120); const month = 1 + Math.floor(rng() * 12); const year = 2024 + Math.floor(rng() * 3);
      const date = `${year}-${String(month).padStart(2,'0')}-${String(1 + Math.floor(rng() * 27)).padStart(2,'0')}`;
      const status = rng() > .12 ? 'Concluído' : 'Cancelado'; const channel = 1 + Math.floor(rng() * 4); const count = 1 + Math.floor(rng() * 4); let total = 0;
      const orderId = i; const rows: Array<[number,number,number,number]> = [];
      for (let j = 0; j < count; j++) { const product = 1 + Math.floor(rng() * productNames.length); const quantity = 1 + Math.floor(rng() * 8); const price = 180 + product * 97; const discount = rng() * 12; total += quantity * price * (1 - discount / 100); rows.push([product, quantity, price, discount]); }
      orderStmt.run([orderId, customer, date, status, channel, Number(total.toFixed(2))]);
      rows.forEach(([product, quantity, price, discount]) => itemStmt.run([itemId++, orderId, product, quantity, price, discount]));
      if (status === 'Concluído') totals[customer] += total;
    }
    orderStmt.free(); itemStmt.free();
    const update = db.prepare('UPDATE customers SET total_revenue = ? WHERE id = ?'); totals.forEach((value, id) => { if (id) update.run([Number(value.toFixed(2)), id]); }); update.free();
    db.run('CREATE INDEX idx_orders_date ON orders(order_date); CREATE INDEX idx_orders_customer ON orders(customer_id); CREATE INDEX idx_items_order ON order_items(order_id)');
    return db;
  })();
  return databasePromise;
}

export function runReadQuery(db: Database, sql: string) {
  const started = performance.now();
  const result = db.exec(sql);
  const first = result[0];
  return { columns: first?.columns ?? [], values: first?.values ?? [], durationMs: Math.round(performance.now() - started), rowCount: first?.values.length ?? 0 };
}
