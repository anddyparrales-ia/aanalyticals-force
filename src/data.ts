import { Product, Client, Order } from './types';

export const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Analytic Pro Laptop',
    description: 'High performance laptop for data analysis.',
    price: 1299.99,
    stock: 15,
    category: 'Electronics',
    image: 'https://picsum.photos/seed/laptop/400/300',
    isSuggested: true
  },
  {
    id: '2',
    name: 'Smart Monitor 4K',
    description: 'Ultra HD monitor with vibrant colors.',
    price: 499.50,
    stock: 8,
    category: 'Electronics',
    image: 'https://picsum.photos/seed/monitor/400/300',
    isNew: true
  },
  {
    id: '3',
    name: 'Ergonomic Keyboard',
    description: 'Comfortable typing for long working hours.',
    price: 89.99,
    stock: 25,
    category: 'Accessories',
    image: 'https://picsum.photos/seed/keyboard/400/300',
    isOnSale: true,
    salePrice: 69.99
  },
  {
    id: '4',
    name: 'Wireless Mouse',
    description: 'Precision tracking with ergonomic design.',
    price: 45.00,
    stock: 40,
    category: 'Accessories',
    image: 'https://picsum.photos/seed/mouse/400/300',
    isSuggested: true
  },
  {
    id: '5',
    name: 'Data Storage Hub',
    description: '10TB external storage for your big data.',
    price: 250.00,
    stock: 10,
    category: 'Storage',
    image: 'https://picsum.photos/seed/storage/400/300',
    isNew: true
  }
];

export const MOCK_CLIENTS: Client[] = [
  {
    id: '2',
    name: 'General User',
    email: 'user@analyticals.com',
    phone: '0999999999',
    address: 'Sede Central Analyticals'
  },
  {
    id: 'c1',
    name: 'Juan Pérez',
    email: 'juan@example.com',
    phone: '0987654321',
    address: 'Av. Amazonas, Quito'
  },
  {
    id: 'c2',
    name: 'María García',
    email: 'maria@example.com',
    phone: '0912345678',
    address: 'Calle Larga, Cuenca'
  }
];

export const MOCK_ORDERS: Order[] = [
  {
    id: 'ord-101',
    clientId: 'c1',
    clientName: 'Juan Pérez',
    items: [
      { productId: '1', productName: 'Analytic Pro Laptop', quantity: 1, price: 1299.99 }
    ],
    total: 1299.99,
    status: 'paid',
    date: '2024-03-20T10:00:00Z',
    paymentMethod: 'Credit Card'
  }
];
