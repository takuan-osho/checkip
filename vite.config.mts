import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [cloudflare()],
	// Keep the behavior of the former `wrangler deploy --minify`.
	build: { minify: true },
});
