// Definindo o objeto de configuração para categorias
export const categoryConfig = {
  'Alimentação': { color: '#ef4444', icon: 'utensils' },
  'Transporte': { color: '#3b82f6', icon: 'bus' },
  'Lazer': { color: '#9333ea', icon: 'ferris-wheel' },
  'Moradia': { color: '#10b981', icon: 'house' },
  'Saúde': { color: '#F97316', icon: 'heart' },
  'Educação': { color: '#8B5CF6', icon: 'book' },
  'Supermercado': { color: '#F59E0B', icon: 'shopping-cart' },
  'Outros': { color: '#64748b', icon: 'circle' }
};

export const summaryData = [
  {
    id: 'spent',
    title: 'Total gasto',
    value: 'R$ 3,248',
    change: {
      value: '12% vs mês passado',
      isPositive: false
    },
    icon: 'wallet'
  },
  {
    id: 'average',
    title: 'Média diária',
    value: 'R$ 108',
    change: {
      value: '8% acima da meta',
      isPositive: true
    },
    icon: 'chart-pie'
  },
  {
    id: 'biggest',
    title: 'Maior despesa',
    value: 'R$ 420',
    subtext: 'Supermercado no dia 15',
    subtextIcon: 'shopping-cart',
    icon: 'alert-triangle'
  },
  {
    id: 'fixed',
    title: 'Despesas fixas',
    value: 'R$ 1,820',
    subtext: '56% do total gasto',
    icon: 'receipt',
    progress: 56
  }
];

export const categoryChartData = [
  { name: 'Alimentação', value: 300, color: categoryConfig['Alimentação'].color },
  { name: 'Transporte', value: 450, color: categoryConfig['Transporte'].color },
  { name: 'Lazer', value: 200, color: categoryConfig['Lazer'].color },
  { name: 'Moradia', value: 400, color: categoryConfig['Moradia'].color },
  { name: 'Saúde', value: 250, color: categoryConfig['Saúde'].color },
  { name: 'Educação', value: 180, color: categoryConfig['Educação'].color },
  { name: 'Supermercado', value: 320, color: categoryConfig['Supermercado'].color },
  { name: 'Outros', value: 150, color: categoryConfig['Outros'].color },
];

export const paymentChartData = [
  { name: 'Crédito', value: 600 },
  { name: 'Débito', value: 300 },
  { name: 'Dinheiro', value: 150 },
  { name: 'Pix', value: 450 },
];

export const monthlyChartData = [
  { name: 'Jan', current: 2200, previous: 2000 },
  { name: 'Fev', current: 2300, previous: 2100 },
  { name: 'Mar', current: 2400, previous: 2200 },
  { name: 'Abr', current: 2500, previous: 2300 },
  { name: 'Mai', current: 2600, previous: 2400 },
  { name: 'Jun', current: 2700, previous: 2500 },
];

export const trendsData = [
  { title: 'Alimentação', change: 30, value: 80, color: categoryConfig['Alimentação'].color },
  { title: 'Transporte', change: -15, value: 60, color: categoryConfig['Transporte'].color },
  { title: 'Lazer', change: 20, value: 40, color: categoryConfig['Lazer'].color },
];

export const recentExpenses = [
  {
    id: '1',
    description: 'Supermercado',
    amount: 420.00,
    category: {
      name: 'Supermercado',
      color: categoryConfig['Supermercado'].color,
      icon: categoryConfig['Supermercado'].icon
    },
    date: '15/06',
    paymentMethod: 'Cartão de crédito',
    status: 'above'
  },
  {
    id: '2',
    description: 'Uber',
    amount: 35.50,
    category: {
      name: 'Transporte',
      color: categoryConfig['Transporte'].color,
      icon: categoryConfig['Transporte'].icon
    },
    date: '14/06',
    paymentMethod: 'Pix',
    status: 'average'
  },
  {
    id: '3',
    description: 'Cinema',
    amount: 68.00,
    category: {
      name: 'Lazer',
      color: categoryConfig['Lazer'].color,
      icon: categoryConfig['Lazer'].icon
    },
    date: '12/06',
    paymentMethod: 'Débito',
    status: 'slightly-above'
  },
  {
    id: '4',
    description: 'Conta de luz',
    amount: 120.30,
    category: {
      name: 'Moradia',
      color: categoryConfig['Moradia'].color,
      icon: categoryConfig['Moradia'].icon
    },
    date: '10/06',
    paymentMethod: 'Débito automático',
    status: 'below'
  },
  {
    id: '5',
    description: 'Restaurante',
    amount: 89.90,
    category: {
      name: 'Alimentação',
      color: categoryConfig['Alimentação'].color,
      icon: categoryConfig['Alimentação'].icon
    },
    date: '09/06',
    paymentMethod: 'Crédito',
    status: 'above'
  }
];
