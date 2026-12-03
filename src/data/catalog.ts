export const semanticCatalog = {
  customers: {
    label: 'Clientes', description: 'Cadastro de clientes e indicadores consolidados de relacionamento.',
    fields: {
      id: 'Identificador único do cliente', name: 'Nome ou razão social', segment: 'Segmento comercial', city: 'Cidade', state: 'Estado',
      created_at: 'Data de cadastro', status: 'Situação cadastral', total_revenue: 'Faturamento total acumulado do cliente'
    }, synonyms: ['cliente', 'comprador', 'conta', 'faturamento por cliente']
  },
  orders: {
    label: 'Pedidos', description: 'Pedidos comerciais e seus valores, datas e situações.',
    fields: { id: 'Identificador do pedido', customer_id: 'Cliente relacionado', order_date: 'Data do pedido', status: 'Situação do pedido', channel_id: 'Canal de venda', total: 'Valor total do pedido' },
    synonyms: ['venda', 'pedido', 'faturamento', 'receita']
  },
  order_items: {
    label: 'Itens de pedido', description: 'Produtos e quantidades vinculados aos pedidos.',
    fields: { id: 'Identificador do item', order_id: 'Pedido relacionado', product_id: 'Produto relacionado', quantity: 'Quantidade', unit_price: 'Preço unitário', discount: 'Desconto aplicado' },
    synonyms: ['itens', 'produtos vendidos', 'quantidade vendida']
  },
  products: {
    label: 'Produtos', description: 'Catálogo de produtos comercializados.',
    fields: { id: 'Identificador do produto', name: 'Nome do produto', category_id: 'Categoria', unit_cost: 'Custo unitário', active: 'Produto ativo' },
    synonyms: ['produto', 'item', 'mercadoria']
  },
  categories: {
    label: 'Categorias', description: 'Classificação comercial dos produtos.',
    fields: { id: 'Identificador da categoria', name: 'Nome da categoria' },
    synonyms: ['categoria', 'linha de produto']
  },
  sales_channels: {
    label: 'Canais de venda', description: 'Origem comercial dos pedidos.',
    fields: { id: 'Identificador do canal', name: 'Nome do canal' },
    synonyms: ['canal', 'origem da venda']
  }
} as const;

export const relationships = [
  'orders.customer_id → customers.id', 'orders.channel_id → sales_channels.id',
  'order_items.order_id → orders.id', 'order_items.product_id → products.id', 'products.category_id → categories.id'
];
export const allowedTablesByRole = {
  admin: ['customers', 'orders', 'order_items', 'products', 'categories', 'sales_channels'],
  analyst: ['customers', 'orders', 'products', 'categories']
} as const;
export const allowedFieldsByRole = {
  admin: Object.fromEntries(Object.entries(semanticCatalog).map(([table, data]) => [table, Object.keys(data.fields)])),
  analyst: {
    customers: ['id', 'name', 'segment', 'city', 'state', 'created_at', 'status', 'total_revenue'],
    orders: ['id', 'customer_id', 'order_date', 'status', 'total'],
    products: ['id', 'name', 'category_id', 'active'],
    categories: ['id', 'name']
  }
} as const;
