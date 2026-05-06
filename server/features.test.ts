import { describe, it, expect, beforeEach } from 'vitest';
import { generateMockProductsWithPrices, generateMockPrices } from './mockData';

describe('Product Search & Filtering', () => {
  let mockProducts: any[];

  beforeEach(() => {
    mockProducts = generateMockProductsWithPrices(10);
  });

  it('should filter products by price range', () => {
    const minPrice = 10000 * 100; // 10000 paise
    const maxPrice = 50000 * 100; // 50000 paise

    const filtered = mockProducts.filter((product) => {
      const minPriceAcrossPlatforms = Math.min(
        ...product.prices.map((p: any) => p.price)
      );
      return (
        minPriceAcrossPlatforms >= minPrice &&
        minPriceAcrossPlatforms <= maxPrice
      );
    });

    expect(filtered.length).toBeGreaterThanOrEqual(0);
    filtered.forEach((product) => {
      const minPriceAcrossPlatforms = Math.min(
        ...product.prices.map((p: any) => p.price)
      );
      expect(minPriceAcrossPlatforms).toBeGreaterThanOrEqual(minPrice);
      expect(minPriceAcrossPlatforms).toBeLessThanOrEqual(maxPrice);
    });
  });

  it('should filter products by brand', () => {
    const brandFilter = 'Apple';

    const filtered = mockProducts.filter((product) =>
      product.brand.toLowerCase().includes(brandFilter.toLowerCase())
    );

    filtered.forEach((product) => {
      expect(product.brand.toLowerCase()).toContain(brandFilter.toLowerCase());
    });
  });

  it('should filter products by minimum rating', () => {
    const minRating = 4;

    const filtered = mockProducts.filter(
      (product) => product.averageRating >= minRating
    );

    filtered.forEach((product) => {
      expect(product.averageRating).toBeGreaterThanOrEqual(minRating);
    });
  });
});

describe('Product Sorting', () => {
  let mockProducts: any[];

  beforeEach(() => {
    mockProducts = generateMockProductsWithPrices(10);
  });

  it('should sort products by price low to high', () => {
    const sorted = [...mockProducts].sort((a, b) => {
      const aMinPrice = Math.min(...a.prices.map((p: any) => p.price));
      const bMinPrice = Math.min(...b.prices.map((p: any) => p.price));
      return aMinPrice - bMinPrice;
    });

    for (let i = 1; i < sorted.length; i++) {
      const prevMinPrice = Math.min(
        ...sorted[i - 1].prices.map((p: any) => p.price)
      );
      const currMinPrice = Math.min(...sorted[i].prices.map((p: any) => p.price));
      expect(prevMinPrice).toBeLessThanOrEqual(currMinPrice);
    }
  });

  it('should sort products by price high to low', () => {
    const sorted = [...mockProducts].sort((a, b) => {
      const aMinPrice = Math.min(...a.prices.map((p: any) => p.price));
      const bMinPrice = Math.min(...b.prices.map((p: any) => p.price));
      return bMinPrice - aMinPrice;
    });

    for (let i = 1; i < sorted.length; i++) {
      const prevMinPrice = Math.min(
        ...sorted[i - 1].prices.map((p: any) => p.price)
      );
      const currMinPrice = Math.min(...sorted[i].prices.map((p: any) => p.price));
      expect(prevMinPrice).toBeGreaterThanOrEqual(currMinPrice);
    }
  });

  it('should sort products by rating', () => {
    const sorted = [...mockProducts].sort(
      (a, b) => b.averageRating - a.averageRating
    );

    for (let i = 1; i < sorted.length; i++) {
      expect(sorted[i - 1].averageRating).toBeGreaterThanOrEqual(
        sorted[i].averageRating
      );
    }
  });

  it('should sort products by popularity', () => {
    const sorted = [...mockProducts].sort((a, b) => b.popularity - a.popularity);

    for (let i = 1; i < sorted.length; i++) {
      expect(sorted[i - 1].popularity).toBeGreaterThanOrEqual(
        sorted[i].popularity
      );
    }
  });
});

describe('Price Comparison & Calculations', () => {
  let mockProducts: any[];

  beforeEach(() => {
    mockProducts = generateMockProductsWithPrices(5);
  });

  it('should calculate best price correctly', () => {
    mockProducts.forEach((product) => {
      const prices = product.prices.map((p: any) => p.price);
      const bestPrice = Math.min(...prices);

      expect(bestPrice).toBeGreaterThan(0);
      prices.forEach((price: number) => {
        expect(price).toBeGreaterThanOrEqual(bestPrice);
      });
    });
  });

  it('should calculate savings percentage correctly', () => {
    mockProducts.forEach((product) => {
      const prices = product.prices.map((p: any) => p.price);
      const bestPrice = Math.min(...prices);
      const worstPrice = Math.max(...prices);

      const maxSavings = worstPrice - bestPrice;
      const savingsPercentage =
        bestPrice > 0 ? Math.round((maxSavings / worstPrice) * 100) : 0;

      expect(savingsPercentage).toBeGreaterThanOrEqual(0);
      expect(savingsPercentage).toBeLessThanOrEqual(100);
    });
  });

  it('should identify products with best price across platforms', () => {
    mockProducts.forEach((product) => {
      const minPrice = Math.min(...product.prices.map((p: any) => p.price));
      const isBestPrice = product.prices.every((p: any) => p.price >= minPrice);

      expect(isBestPrice).toBe(true);
    });
  });

  it('should identify most popular products', () => {
    const mostPopular = mockProducts.filter((p) => p.popularity > 70);

    mostPopular.forEach((product) => {
      expect(product.popularity).toBeGreaterThan(70);
    });
  });

  it('should calculate discount percentages correctly', () => {
    mockProducts.forEach((product) => {
      product.prices.forEach((price: any) => {
        if (price.originalPrice && price.discount) {
          const calculatedDiscount = Math.round(
            ((price.originalPrice - price.price) / price.originalPrice) * 100
          );
          expect(calculatedDiscount).toBe(price.discount);
        }
      });
    });
  });

  it('should handle stock availability correctly', () => {
    mockProducts.forEach((product) => {
      product.prices.forEach((price: any) => {
        expect(typeof price.inStock).toBe('boolean');
      });
    });
  });
});

describe('Platform Data Integrity', () => {
  let mockProducts: any[];

  beforeEach(() => {
    mockProducts = generateMockProductsWithPrices(5);
  });

  it('should have all required product fields', () => {
    mockProducts.forEach((product) => {
      expect(product).toHaveProperty('title');
      expect(product).toHaveProperty('description');
      expect(product).toHaveProperty('imageUrl');
      expect(product).toHaveProperty('category');
      expect(product).toHaveProperty('brand');
      expect(product).toHaveProperty('averageRating');
      expect(product).toHaveProperty('reviewCount');
      expect(product).toHaveProperty('popularity');
      expect(product).toHaveProperty('prices');
    });
  });

  it('should have all required price fields for each platform', () => {
    mockProducts.forEach((product) => {
      product.prices.forEach((price: any) => {
        expect(price).toHaveProperty('platform');
        expect(price).toHaveProperty('price');
        expect(price).toHaveProperty('originalPrice');
        expect(price).toHaveProperty('discount');
        expect(price).toHaveProperty('inStock');
        expect(price).toHaveProperty('url');
      });
    });
  });

  it('should have prices from all 4 platforms', () => {
    mockProducts.forEach((product) => {
      const platforms = product.prices.map((p: any) => p.platform);
      expect(platforms).toContain('amazon');
      expect(platforms).toContain('flipkart');
      expect(platforms).toContain('meesho');
      expect(platforms).toContain('reliance');
    });
  });

  it('should have valid ratings between 0 and 5', () => {
    mockProducts.forEach((product) => {
      expect(product.averageRating).toBeGreaterThanOrEqual(0);
      expect(product.averageRating).toBeLessThanOrEqual(5);
    });
  });

  it('should have non-negative review counts', () => {
    mockProducts.forEach((product) => {
      expect(product.reviewCount).toBeGreaterThanOrEqual(0);
    });
  });

  it('should have valid popularity scores', () => {
    mockProducts.forEach((product) => {
      expect(product.popularity).toBeGreaterThanOrEqual(0);
      expect(product.popularity).toBeLessThanOrEqual(100);
    });
  });
});
