import { describe, expect, it } from 'vitest';
import { inspectWooCommerceTargets } from '../src/index.js';

describe('inspectWooCommerceTargets', () => {
  it('normalizes configured stores without probing', async () => {
    const inspections = await inspectWooCommerceTargets([
      {
        id: 'woocommerce-main',
        kind: 'woocommerce',
        label: 'WooCommerce Main',
        siteUrl: 'https://example.com/shop',
        readonly: true,
      },
    ]);

    expect(inspections[0].wpJsonUrl).toBe('https://example.com/shop/wp-json/');
    expect(inspections[0].storeApiUrl).toBe('https://example.com/shop/wp-json/wc/store/');
    expect(inspections[0].restApiUrl).toBe('https://example.com/shop/wp-json/wc/v3/');
    expect(inspections[0].remoteProbe).toBe('disabled');
  });
});
