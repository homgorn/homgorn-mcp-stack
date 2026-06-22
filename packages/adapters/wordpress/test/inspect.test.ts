import { describe, expect, it } from 'vitest';
import { inspectWordPressTargets } from '../src/index.js';

describe('inspectWordPressTargets', () => {
  it('normalizes configured sites without probing', async () => {
    const inspections = await inspectWordPressTargets([
      {
        id: 'wordpress-main',
        kind: 'wordpress',
        label: 'WordPress Main',
        siteUrl: 'https://example.com/blog',
        readonly: true,
      },
    ]);

    expect(inspections).toHaveLength(1);
    expect(inspections[0].siteUrl).toBe('https://example.com/blog/');
    expect(inspections[0].wpJsonUrl).toBe('https://example.com/blog/wp-json/');
    expect(inspections[0].remoteProbe).toBe('disabled');
    expect(inspections[0].home).toBe('https://example.com/blog/');
  });

  it('can probe the WordPress REST index when enabled', async () => {
    const inspections = await inspectWordPressTargets(
      [
        {
          id: 'wordpress-main',
          kind: 'wordpress',
          label: 'WordPress Main',
          siteUrl: 'https://example.com',
          readonly: true,
        },
      ],
      {
        probe: true,
        fetchImpl: async () =>
          new Response(
            JSON.stringify({
              name: 'Homgorn Site',
              description: 'Primary publishing site',
              home: 'https://example.com',
              namespaces: ['wp/v2', 'custom/v1'],
              routes: {
                '/wp/v2/posts': {},
                '/wp/v2/pages': {},
              },
            }),
            {
              status: 200,
              headers: {
                'content-type': 'application/json',
              },
            },
          ),
      },
    );

    expect(inspections[0].remoteProbe).toBe('ok');
    expect(inspections[0].siteName).toBe('Homgorn Site');
    expect(inspections[0].description).toBe('Primary publishing site');
    expect(inspections[0].namespaces).toEqual(['custom/v1', 'wp/v2']);
    expect(inspections[0].routesCount).toBe(2);
    expect(inspections[0].sampleRoutes).toContain('/wp/v2/posts');
  });
});
