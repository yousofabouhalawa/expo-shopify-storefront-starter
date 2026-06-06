import { type ShopifyProduct } from './shopify';

export const mockProducts: ShopifyProduct[] = [
  {
    id: 'demo-modular-daypack',
    handle: 'modular-daypack',
    title: 'Modular Daypack',
    description:
      'A structured everyday pack with a padded laptop sleeve, weather-ready shell, and clean internal organization.',
    imageUrl:
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Black daypack on a neutral background',
    price: '118.00',
    currencyCode: 'USD',
    availableForSale: true,
    variantId: 'demo-variant-modular-daypack',
  },
  {
    id: 'demo-canvas-tote',
    handle: 'market-canvas-tote',
    title: 'Market Canvas Tote',
    description:
      'Heavy canvas, soft leather handles, and a flat base sized for errands, laptops, or weekend produce.',
    imageUrl:
      'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Canvas tote bag on a neutral background',
    price: '64.00',
    currencyCode: 'USD',
    availableForSale: true,
    variantId: 'demo-variant-market-canvas-tote',
  },
  {
    id: 'demo-ceramic-cup',
    handle: 'stack-ceramic-cup',
    title: 'Stack Ceramic Cup',
    description:
      'Hand-glazed stoneware with a narrow foot, balanced weight, and a stackable profile for small kitchens.',
    imageUrl:
      'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Stacked ceramic cups',
    price: '28.00',
    currencyCode: 'USD',
    availableForSale: true,
    variantId: 'demo-variant-stack-ceramic-cup',
  },
  {
    id: 'demo-wool-cap',
    handle: 'rib-wool-cap',
    title: 'Rib Wool Cap',
    description:
      'Soft merino rib knit with a compact crown, made for cold commutes and low-key travel days.',
    imageUrl:
      'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Wool cap in soft natural light',
    price: '42.00',
    currencyCode: 'USD',
    availableForSale: true,
    variantId: 'demo-variant-rib-wool-cap',
  },
];
