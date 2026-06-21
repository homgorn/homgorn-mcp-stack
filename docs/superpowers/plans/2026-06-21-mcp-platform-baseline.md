# Homgorn MCP Stack Baseline Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a local-first MCP platform repo with a typed config model, a minimal manifest layer, a runnable server entrypoint, and tests that prove the first slice works.

**Architecture:** Keep the core separate from the MCP runtime. The core owns config normalization, adapter metadata, and manifest generation. The server package wires the MCP SDK and transports around that core, while adapter packages stay read-only and config-driven until explicit write flows are added later.

**Tech Stack:** TypeScript, Node.js, vitest, MCP TypeScript SDK, npm workspaces.

---

### Task 1: Repository scaffold

**Files:**
- Create: `README.md`
- Create: `.gitignore`
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vitest.config.ts`
- Create: `docs/architecture.md`
- Create: `docs/roadmap.md`
- Create: `config/example.platform.json`
- Create: `wiki/INDEX.md`
- Create: `wiki/PROJECT_MEMORY.md`

- [x] **Step 1: Add the scaffold files**

- [x] **Step 2: Run `npm install` and confirm the workspace metadata is valid**

- [x] **Step 3: Run `npm test` once the first test exists**

### Task 2: Core config and manifest

**Files:**
- Create: `packages/core/package.json`
- Create: `packages/core/test/manifest.test.ts`
- Create: `packages/core/src/manifest.ts`

- [x] **Step 1: Write the failing config/manifest test**

```ts
import { describe, expect, it } from 'vitest';
import { buildPlatformManifest } from '../src/manifest';

describe('buildPlatformManifest', () => {
  it('adds the default platform tool and adapter descriptors', () => {
    const manifest = buildPlatformManifest({
      platformName: 'Homgorn MCP Platform',
      adapters: [
        {
          id: 'wordpress-main',
          kind: 'wordpress',
          label: 'WordPress Main',
          siteUrl: 'https://example.com',
          readonly: true,
        },
      ],
    });

    expect(manifest.name).toBe('Homgorn MCP Platform');
    expect(manifest.tools.map((tool) => tool.name)).toContain('platform.list_targets');
    expect(manifest.tools.map((tool) => tool.name)).toContain('wordpress.describe_site');
  });
});
```

- [x] **Step 2: Run the test and confirm it fails because the module is missing**

- [x] **Step 3: Implement the smallest manifest function that satisfies the test**

- [x] **Step 4: Run the test again and confirm it passes**

### Task 3: Minimal MCP server slice

**Files:**
- Create: `packages/server/package.json`
- Create: `packages/server/test/server.test.ts`
- Create: `packages/server/src/server.ts`
- Create: `packages/server/src/stdio.ts`

- [x] **Step 1: Write a failing test that starts the stdio server and lists tools**
- [x] **Step 2: Run the test and confirm the SDK wiring is incomplete**
- [x] **Step 3: Implement the stdio server factory**
- [x] **Step 4: Run the test again and confirm it passes**

### Note

Streamable HTTP, adapter packs beyond the baseline, and export/registry flows are intentionally left for the next phase.
