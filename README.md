# CheckIP

An IP address information service built with [Hono](https://hono.dev/) and deployed on Cloudflare Workers.

## Features

- IP address detection
- Deployed globally via Cloudflare Workers
- Built with TypeScript

## Getting Started

### Prerequisites

- Node.js & npm (a version supported by the [`cf` CLI](https://github.com/cloudflare/cf))
- A Cloudflare account (required for deployment on Cloudflare Workers)

### Setup

1.  **Install & Run Locally:**

```bash
npm install
npm run dev
```

2.  **Deploy:**

```bash
npx cf auth login   # first time only
npm run deploy
```

The Worker is configured in `cloudflare.config.ts`. Run `npm run cf-typegen` after changing it to regenerate the types in `.cloudflare/types/`.
