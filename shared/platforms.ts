/**
 * E-commerce platform configuration and constants
 */

export type PlatformId = 'amazon' | 'flipkart' | 'meesho' | 'reliance' | 'croma' | 'tatacliq';

export interface Platform {
  id: PlatformId;
  name: string;
  logo: string;
  color: string;
  url: string;
}

export const PLATFORMS: Record<PlatformId, Platform> = {
  amazon: {
    id: 'amazon',
    name: 'Amazon',
    logo: '🅰️',
    color: '#FF9900',
    url: 'https://amazon.in',
  },
  flipkart: {
    id: 'flipkart',
    name: 'Flipkart',
    logo: '📦',
    color: '#0052CC',
    url: 'https://flipkart.com',
  },
  meesho: {
    id: 'meesho',
    name: 'Meesho',
    logo: '🛍️',
    color: '#C1272D',
    url: 'https://meesho.com',
  },
  reliance: {
    id: 'reliance',
    name: 'Reliance Digital',
    logo: '⚡',
    color: '#0066CC',
    url: 'https://reliancedigital.in',
  },
  croma: {
    id: 'croma',
    name: 'Croma',
    logo: '🟢',
    color: '#12daa8',
    url: 'https://croma.com',
  },
  tatacliq: {
    id: 'tatacliq',
    name: 'Tata CLiQ',
    logo: '🛒',
    color: '#da1c5c',
    url: 'https://tatacliq.com',
  },
};

export const PLATFORM_IDS = Object.keys(PLATFORMS) as PlatformId[];

export function getPlatform(id: string): Platform | undefined {
  return PLATFORMS[id as PlatformId];
}
