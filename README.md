<a alt="Nx logo" href="https://nx.dev" target="_blank" rel="noreferrer"><img src="https://raw.githubusercontent.com/nrwl/nx/master/images/nx-logo.png" width="45"></a>

# Enterprise Angular Monorepo Setup Guide (Nx)

##### Finish your CI setup

[Click here to finish setting up your workspace!](https://cloud.nx.app/connect/mZ4q6SE2xh)

> **Copy this into** `setup-guide.md` **or** `commands.txt` — ready to paste and use.

[![Nx](https://img.shields.io/badge/Nx-v18%2B-blue)](https://nx.dev) ![Monorepo](https://img.shields.io/badge/Monorepo-Angular%20%2B%20Nx-orange)

---

## Table of contents

1. [Quick Prerequisites](#quick-prerequisites)
2. [Phase 1 — Workspace Setup](#phase-1---workspace-setup)
3. [Phase 2 — Generating Scalable Libraries](#phase-2---generating-scalable-libraries)

   - [A. Domain Library](#a-domain-library-interfaces--types)
   - [B. Data-Access Library](#b-data-access-library-state--api)
   - [C. Feature Library](#c-feature-library-smart-components)

4. [Phase 3 — Business Logic (Services, Facade)](#phase-3---generating-business-logic)
5. [Phase 4 — UI Components (Foldered)](#phase-4---generating-ui-components-foldered)
6. [Phase 5 — Architecture Cheat Sheet](#phase-5---architecture-cheat-sheet)
7. [Examples & Tips](#examples--tips)
8. [SCSS Mixins Starter (optional)](#scss-mixins-starter-optional)
9. [Next steps / Offer](#next-steps--offer)
10. [Run tasks](#run-tasks)
    - [Add new projects](#add-new-projects)
    - [Install Nx Console](#install-nx-console)

---

# Quick prerequisites

- Node.js (LTS) installed
- `npx` available (comes with Node)
- Recommended: global Git, Docker (if using Nx Cloud CI caching)
- Nx v18+ (commands below are optimized for Nx v18 and above)

> ⚠️ **Strict/Scalable Folder Structure:** this guide enforces strict boundaries (no business code in `apps/clientx`). Use `--importPath` for libraries to avoid collisions.

---

# Phase 1 — Workspace Setup

Initialize the monorepo (Esbuild + Standalone + SSR + Jest + Playwright).

```bash
# 1. Create the Workspace
# Prompts:
# - SSR: Yes
# - Test Runner: Jest
# - E2E: Playwright
# - Nx Cloud: Yes (recommended)
npx create-nx-workspace@latest client-x --preset=angular-monorepo --appName=clientx --style=scss --bundler=esbuild

# 2. Enter the directory
cd clientx
```

Change the project name.

```bash
# Change the project name
# Options:
# - Older Name: clientx
# - New Name: shop
npx nx g @nx/workspace:move --project clientx --destination apps/shop

# 2. Enter the directory
cd shop
```

---

# Phase 2 — Generating Scalable Libraries

We keep `apps/clientx` free of logic. Create libraries under `libs/...` and **always** use `--importPath` for explicit package names (e.g. `@client-x/products/domain`).

> ✅ **Goal:** Strong boundaries, clean imports, single responsibility per library.

### A. Domain Library — Interfaces & Types

_Stores shared interfaces. No logic, no UI._

```bash
npx nx g @nx/angular:library \
  --name=products-domain \
  --directory=libs/products/domain \
  --importPath=@client-x/products/domain \
  --bundler=esbuild
```

**What to keep here**

- Type-only exports: `Product`, `Category`, DTOs
- `index.ts` must re-export everything important

---

### B. Data-Access Library — State & API

_Stores services, facades, signals — the brain of the feature._

```bash
npx nx g @nx/angular:library \
  --name=products-data-access \
  --directory=libs/products/data-access \
  --importPath=@client-x/products/data-access \
  --bundler=esbuild
```

**What to keep here**

- `ProductApiService` (HTTP only)
- `ProductFacade` (signals, selectors, readonly access)
- No direct DOM/UI code

---

### C. Feature Library — Smart Components (Page/Route)

_Stores Page / Route components — the view._

```bash
npx nx g @nx/angular:library \
  --name=products-feature-list \
  --directory=libs/products/feature-list \
  --importPath=@client-x/products/feature-list \
  --bundler=esbuild
```

**What to keep here**

- Components + route-level wiring
- Inject facades — **never** `HttpClient` directly

---

# Phase 3 — Generating Business Logic

We generate business code inside the `products-data-access` project.

### A. API Service (HTTP calls only)

```bash
npx nx g @nx/angular:service infrastructure/product-api --project=products-data-access
```

**Guidelines**

- `ProductApiService` uses `HttpClient`
- Methods return `Observable<Product[]>`, `Observable<Product>` etc.

---

### B. Facade (State Management — Signals)

```bash
npx nx g @nx/angular:class application/product-facade --project=products-data-access --type=service
```

**Guidelines**

- Facade is responsible for exposing `readonly` signals and simple methods (load, refresh, select).
- Inject `ProductApiService` into the facade, perform side effects here.
- Export `ProductFacade` in `index.ts` of the library.

---

# Phase 4 — Generating UI Components (Foldered)

**Important:** repeat the component name in the path to create a _folder_ in Nx (prevents flat-file generation).

```bash
# Syntax: libs/<scope>/feature/src/lib/<feature>/<component>/<component>
npx nx g @nx/angular:component \
  libs/products/feature-list/src/lib/product-list/product-list \
  --export
```

**Why foldered?**

- Creates `product-list/` folder with `product-list.component.ts|html|scss|spec.ts` — keeps large features organized.

---

# Phase 5 — Architecture Cheat Sheet

Follow these rules when implementing code.

## 1. Domain (`libs/products/domain`)

- Define types/interfaces only.

```ts
// libs/products/domain/src/lib/product.ts
export interface Product {
  id: number;
  name: string;
  price: number;
  // ...
}
```

- Re-export in `index.ts`.

## 2. Data Access (`libs/products/data-access`)

- **Service:** `HttpClient` calls **only**. Return `Observable<Product[]>`.
- **Facade:** Inject service, manage `signal<Product[]>`, expose `readonly products`.
- Export `ProductFacade` in `index.ts`.

## 3. Feature (`libs/products/feature-list`)

- **Component:** Inject `ProductFacade`.
- **Template (Signals):**

```html
<!-- product-list.component.html -->
<ng-container *ngIf="facade.loading() as loading">
  <div *ngIf="loading">Loading...</div>
  <ul *ngIf="!loading">
    <li *ngFor="let p of facade.products()">{{ p.name }} — {{ p.price | currency }}</li>
  </ul>
</ng-container>
```

- NEVER inject `HttpClient` here.

## 4. App (`apps/clientx`)

- Routes: lazy-load features:

```ts
{
  path: 'products',
  loadComponent: () =>
    import('@client-x/products/feature-list').then(m => m.ProductListComponent)
}
```

---

# Examples & Tips

### `index.ts` pattern (library)

```ts
// libs/products/data-access/src/index.ts
export * from './lib/product-api.service';
export * from './lib/product-facade.service';
export * from './lib/models'; // if any model adapters
```

### Nx best-practices

- Use `--importPath` for all public libraries.
- Keep libraries small and focused (Domain, Data Access, Feature).
- Use `nx dep-graph` to validate boundaries during development.

---

# SCSS Mixins Starter (optional)

Below is a compact starter set for a scalable design system (colors, spacing, typography). Paste into `libs/design-system/styles/_mixins.scss` or similar.

```scss
// libs/design-system/styles/_variables.scss
$color-primary: #0d6efd;
$color-secondary: #6c757d;
$color-accent: #6610f2;

$space-0: 0;
$space-1: 4px;
$space-2: 8px;
$space-3: 12px;
$space-4: 16px;
$space-5: 24px;
$space-6: 32px;

$font-stack: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial;
$font-size-base: 16px;
```

```scss
// libs/design-system/styles/_mixins.scss
@import 'variables';

@mixin font-base {
  font-family: $font-stack;
  font-size: $font-size-base;
  line-height: 1.4;
}

@mixin container($max-width: 1200px) {
  width: 100%;
  max-width: $max-width;
  margin-left: auto;
  margin-right: auto;
  padding-left: $space-3;
  padding-right: $space-3;
}

@mixin btn($bg: $color-primary, $padding: $space-3 $space-4) {
  display: inline-block;
  background: $bg;
  color: #fff;
  padding: $padding;
  border-radius: 6px;
  text-decoration: none;
  &:hover {
    opacity: 0.92;
  }
}
```

> Tip: export a single `design-system` library and import its SCSS in component styles via `@use` or `@import` (Angular allows global styles shared across libs).

---

# Next steps / Offer

Would you like me to:

- ✅ Generate a full **SCSS design system** (variables, mixins, tokens, utilities) for the repo?
- ✅ Produce a ready-to-drop **`ProductFacade`** and **`ProductApiService`** implementation (TS + tests)?
- ✅ Create sample **route wiring** and `app.module`/standalone bootstrap examples?

If yes, tell me which one to generate first and I’ll include the full code (services, facades, SCSS files, and unit tests) ready to paste into your monorepo.

---

## Quick copy-paste filename suggestions

- `setup-guide.md` (primary)
- `commands.txt` (quick shell copy)
- `libs/design-system/styles/_mixins.scss` (SCSS starter)

---

If you want, I’ll now generate the SCSS mixins file **complete** with tokens, utility helpers, and an example of how to import it in a component — or I can scaffold `ProductApiService` + `ProductFacade` implementations with Jest tests. Which one should I generate first?

---

# Run tasks

To run the dev server for your app, use:

```sh
npx nx serve clientx
```

To create a production bundle:

```sh
npx nx build clientx
```

To see all available targets to run for a project, run:

```sh
npx nx show project clientx
```

These targets are either [inferred automatically](https://nx.dev/concepts/inferred-tasks?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) or defined in the `project.json` or `package.json` files.

[More about running tasks in the docs &raquo;](https://nx.dev/features/run-tasks?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

## Add new projects

While you could add new projects to your workspace manually, you might want to leverage [Nx plugins](https://nx.dev/concepts/nx-plugins?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) and their [code generation](https://nx.dev/features/generate-code?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) feature.

Use the plugin's generator to create new projects.

To generate a new application, use:

```sh
npx nx g @nx/angular:app demo
```

To generate a new library, use:

```sh
npx nx g @nx/angular:lib mylib
```

You can use `npx nx list` to get a list of installed plugins. Then, run `npx nx list <plugin-name>` to learn about more specific capabilities of a particular plugin. Alternatively, [install Nx Console](https://nx.dev/getting-started/editor-setup?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) to browse plugins and generators in your IDE.

[Learn more about Nx plugins &raquo;](https://nx.dev/concepts/nx-plugins?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) | [Browse the plugin registry &raquo;](https://nx.dev/plugin-registry?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

[Learn more about Nx on CI](https://nx.dev/ci/intro/ci-with-nx#ready-get-started-with-your-provider?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

## Install Nx Console

Nx Console is an editor extension that enriches your developer experience. It lets you run tasks, generate code, and improves code autocompletion in your IDE. It is available for VSCode and IntelliJ.

[Install Nx Console &raquo;](https://nx.dev/getting-started/editor-setup?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
