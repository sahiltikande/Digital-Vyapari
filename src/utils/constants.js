export const CATEGORIES = [
  'Vegetables',
  'Fruits',
  'Sprouts',
  'Grains',
  'Dairy',
  'Spices',
  'Other',
];

export const LOW_STOCK_KG = 10;

// True in the static GitHub Pages build (no API/database): the app runs in Demo Mode only.
export const DEMO_ONLY = import.meta.env.VITE_DEMO_ONLY === 'true';

export const ORDER_STATUSES = ['All', 'Pending', 'Completed', 'Cancelled'];

export const CHART_COLORS = [
  '#16A34A',
  '#2E90FA',
  '#F79009',
  '#7A5AF8',
  '#15B79E',
  '#EE46BC',
  '#EF6820',
  '#667085',
];

export const TEAM_MEMBERS = [
  {
    name: 'Sahil Tikande',
    role: 'Backend & API',
    photo: `${import.meta.env.BASE_URL}assets/images/sahil.png`,
    tag: 'Main developer',
  },
  {
    name: 'Gaurav Kate',
    role: 'Frontend developer',
    photo: `${import.meta.env.BASE_URL}assets/images/gaurav.jpg`,
    tag: null,
  },
  {
    name: 'Kiran Jathar',
    role: 'Database developer',
    photo: `${import.meta.env.BASE_URL}assets/images/kiran.jpg`,
    tag: null,
  },
];

export const ABOUT_FEATURES = [
  {
    icon: 'leaf',
    tone: 'success',
    title: 'Supply entry',
    description: 'Record produce received from farmers and download professional PDF invoices.',
  },
  {
    icon: 'package',
    tone: 'info',
    title: 'Live inventory',
    description: 'Search, sort and export stock with automatic low-stock alerts.',
  },
  {
    icon: 'chart',
    tone: 'violet',
    title: 'Analytics',
    description: 'See value and stock by category, and which produce needs attention.',
  },
  {
    icon: 'store',
    tone: 'warning',
    title: 'Marketplace',
    description: 'Shopkeepers browse listings and order; stock updates automatically.',
  },
  {
    icon: 'clipboard',
    tone: 'info',
    title: 'Order tracking',
    description: 'Follow every order by status and export records for accounts.',
  },
  {
    icon: 'shield',
    tone: 'success',
    title: 'Secure accounts',
    description: 'Separate Vyapari and Shopkeeper access backed by PostgreSQL authentication.',
  },
];

export const BUILT_WITH = [
  'React 19',
  'Vite 7',
  'Node.js & Express',
  'PostgreSQL',
  'Recharts',
  'jsPDF',
];
