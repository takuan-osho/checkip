import { defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "checkip",
		compatibilityDate: "2025-04-27",
		entrypoint: "src/index.ts",
		observability: {
			enabled: true,
			logs: {
				enabled: true,
				destinations: [
					"grafana-logs",
				],
			},
			traces: {
				enabled: true,
				destinations: [
					"grafana-traces",
				],
			},
		},
		domains: [
			"checkip.programarch.com",
			"checkip.takuan-osho.com",
			"checkip.takuan-osho.net",
		],
	},
});
