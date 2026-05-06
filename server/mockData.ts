/**
 * Mock data generator for development and testing
 * Generates realistic product and price data across platforms
 */

import { PLATFORM_IDS } from '../shared/platforms';

const PRODUCT_TITLES = [
  'Ceiling Fan 1200mm',
  'iPhone 13 Pro Max',
  'Samsung 55 inch 4K TV',
  'Sony Wireless Headphones',
  'Dell Laptop 16GB RAM',
  'Philips LED Bulbs Pack',
  'LG Refrigerator 500L',
  'Bosch Washing Machine',
  'Canon DSLR Camera',
  'Kindle Paperwhite',
  'Apple Watch Series 7',
  'Dyson Vacuum Cleaner',
  'Instant Pot Pressure Cooker',
  'Nikon Camera Lens',
  'Xiaomi Smart TV 43 inch',
];

const BRANDS = [
  'Apple',
  'Samsung',
  'Sony',
  'LG',
  'Dell',
  'HP',
  'Canon',
  'Nikon',
  'Philips',
  'Bosch',
  'Dyson',
  'Xiaomi',
  'OnePlus',
  'Realme',
  'Motorola',
];

const CATEGORIES = [
  'Electronics',
  'Home Appliances',
  'Computers',
  'Cameras',
  'Audio',
  'Smartphones',
  'Televisions',
];

export interface MockProduct {
  title: string;
  description: string;
  imageUrl: string;
  category: string;
  brand: string;
  averageRating: number;
  reviewCount: number;
  popularity: number;
}

export interface MockProductPrice {
  platform: string;
  price: number;
  originalPrice: number;
  discount: number;
  inStock: boolean;
  url: string;
}

function getRandomItem<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function getRandomNumber(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomRating(): number {
  return Math.round((Math.random() * 2 + 3) * 10) / 10;
}

export function generateMockProduct(index: number): MockProduct {
  const title = PRODUCT_TITLES[index % PRODUCT_TITLES.length];
  const brand = getRandomItem(BRANDS);
  const category = getRandomItem(CATEGORIES);

  return {
    title: `${title} - ${brand}`,
    description: `High-quality ${title.toLowerCase()} from ${brand}. Perfect for your needs with excellent features and durability.`,
    imageUrl: `https://via.placeholder.com/300x300?text=${encodeURIComponent(title)}`,
    category,
    brand,
    averageRating: getRandomRating(),
    reviewCount: getRandomNumber(100, 5000),
    popularity: getRandomNumber(1, 100),
  };
}

export function generateMockPrices(productIndex: number): MockProductPrice[] {
  const basePrice = getRandomNumber(5000, 100000) * 100;
  const prices: MockProductPrice[] = [];

  PLATFORM_IDS.forEach((platform) => {
    const priceVariation = getRandomNumber(-15, 15);
    const price = Math.round(basePrice * (1 + priceVariation / 100));
    const originalPrice = Math.round(price * (1 + getRandomNumber(5, 30) / 100));
    const discount = Math.round(((originalPrice - price) / originalPrice) * 100);

    prices.push({
      platform,
      price,
      originalPrice,
      discount,
      inStock: Math.random() > 0.1,
      url: `https://${platform}.example.com/product/${productIndex}`,
    });
  });

  return prices;
}

export function generateMockProducts(count: number = 50): MockProduct[] {
  return Array.from({ length: count }, (_, i) => generateMockProduct(i));
}

export function generateMockProductsWithPrices(count: number = 50) {
  return Array.from({ length: count }, (_, i) => ({
    ...generateMockProduct(i),
    prices: generateMockPrices(i),
  }));
}
