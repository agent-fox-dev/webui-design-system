# Quality commands of the repository. `make help` lists them.

# Keep wrangler's logs inside the project and its telemetry off.
export WRANGLER_LOG_PATH ?= $(CURDIR)/.wrangler/logs
export WRANGLER_SEND_METRICS ?= false

NPX := npx --no-install
IMAGE ?= webui

.PHONY: help dev build node image test fmt vet lint check clean

help: ## List all targets
	@grep -E '^[a-z]+:.*## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*## "} {printf "  %-10s %s\n", $$1, $$2}'

dev: ## Run the website and the server locally (http://localhost:5173)
	$(NPX) vite dev

build: ## Build for Cloudflare: the website and the Worker into dist/
	$(NPX) vite build

node: ## Build the standalone Node.js server into dist/node/
	npm run build:node

image: ## Build the container image (IMAGE=name, default webui)
	docker build -t $(IMAGE) .

test: ## Run the tests
	$(NPX) vitest run

fmt: ## Format all source files in place
	$(NPX) prettier --write --log-level warn .

vet: ## Type-check the project
	$(NPX) tsc --noEmit -p tsconfig.json

lint: ## Run the linter and check formatting
	$(NPX) eslint .
	$(NPX) prettier --check --log-level warn .

check: fmt vet lint test ## fmt, vet, lint and test

clean: ## Remove build output
	rm -rf dist coverage
