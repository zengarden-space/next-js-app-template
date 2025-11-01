# Next.js App Router Template for Homelab

Production-ready Next.js App Router template with complete Kubernetes deployment, CI/CD, and testing infrastructure optimized for homelab environments.

> **📋 See [CLAUDE.md](CLAUDE.md) for complete template documentation**

## Quick Start

**After cloning this template:**

```bash
# 1. Initialize using the /init agent
# Use the /init command in Claude Code or ask: "Initialize this template"
# The agent will ask questions and customize everything for your project

# 2. Apply secrets to cluster (after init)
kubectl apply -f helm/secrets-dev.yaml
kubectl apply -f helm/secrets-prod.yaml  # if using prod

# 3. Push to Gitea (CI/CD auto-deploys)
git push -u origin main
```

The initialization agent will:
- Ask about your project (name, description, features)
- Configure optional services (PostgreSQL, Redis)
- Rename all template references
- Create environment configs (dev/prod)
- Set up secrets templates
- Initialize git repository

## Features

- **Next.js 16** with App Router + TypeScript + Tailwind CSS 4
- **Kubernetes Helm Chart** with optional PostgreSQL (CNPG) and Redis
- **CI/CD Pipeline** (Gitea Actions) - lint, test, build, scan, deploy
- **Testing** - Playwright (E2E) + Vitest (Integration) with Docker Compose
- **Secret Management** - External Secrets Operator + DerivedSecret CRD
- **Security** - Non-root containers, dropped capabilities, read-only filesystem
- **Monitoring** - ServiceMonitor for Prometheus/Victoria Metrics

## Local Development

```bash
npm install
npm run dev                      # Development server (http://localhost:3000)
npm run test:e2e                 # E2E tests (Playwright)
npm run test:integration:all     # Integration tests (Vitest + Docker)
```

## Helm Deployment

```bash
# Development
helm install my-app ./helm/my-app -f ./helm/values-dev.yaml

# Production
helm install my-app ./helm/my-app -f ./helm/values-prod.yaml

# With optional services
helm install my-app ./helm/my-app -f ./helm/values-prod.yaml \
  --set postgresql.enabled=true \
  --set redis.enabled=true \
  --set externalSecrets.enabled=true
```

## Project Structure

```
├── app/                      # Next.js App Router
├── tests/
│   ├── e2e/                  # Playwright tests (Page Object Model)
│   └── integration/          # Vitest tests + Docker Compose
├── helm/
│   ├── [chart-name]/         # Helm chart (11 templates)
│   ├── values-dev.yaml       # Dev environment
│   ├── values-prod.yaml      # Prod environment
│   ├── secrets-*.yaml        # Manual secrets (gitignored)
│   ├── README.md             # Helm documentation
│   └── SECRETS.md            # Secret management guide
├── .github/workflows/
│   ├── ci-cd.yml            # Main pipeline
│   └── pr-cleanup.yml       # PR cleanup
├── Dockerfile               # Multi-stage production build
└── TESTING.md               # Testing guide
```

## Documentation

- **[CLAUDE.md](CLAUDE.md)** - Complete template documentation
- **[TESTING.md](TESTING.md)** - Testing guide (E2E + Integration)
- **[helm/README.md](helm/README.md)** - Helm chart documentation
- **[helm/SECRETS.md](helm/SECRETS.md)** - Secret management guide

## Important Notes

⚠️ **Secrets must be applied manually to the cluster before deployment!**

```bash
# Edit with actual values
vim helm/secrets-dev.yaml

# Apply to 'secrets' namespace
kubectl apply -f helm/secrets-dev.yaml

# Verify
kubectl get secret dev-my-app -n secrets
```

See [helm/SECRETS.md](helm/SECRETS.md) for detailed secret management.

## CI/CD Workflow

1. **Push to main** → CI/CD pipeline runs
2. **Build image** → Push to Gitea registry with SHA tag
3. **Generate manifests** → Helm template with image tag
4. **Dev environment** → Auto-deploy via ArgoCD ApplicationSet
5. **Prod environment** → Create PR in manifests repo for approval

## Testing

```bash
# E2E Tests
npm run test:e2e              # Headless
npm run test:e2e:headed       # With browser
npm run test:e2e:debug        # Debug mode
npm run test:e2e:ui           # Interactive UI

# Integration Tests
npm run test:integration:all  # Full cycle with Docker
npm run test:integration      # Tests only
npm run test:integration:watch  # Watch mode
```

## Tech Stack

- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS 4
- **Testing:** Playwright, Vitest, Docker Compose
- **Deployment:** Kubernetes, Helm, ArgoCD, Gitea Actions
- **Database:** PostgreSQL (CloudNativePG operator)
- **Cache:** Redis
- **Secrets:** External Secrets Operator
- **Ingress:** nginx (internal: MetalLB, external: Cloudflare Tunnel)
- **Monitoring:** Victoria Metrics + Grafana

## Credits

🤖 Generated with [Claude Code](https://claude.com/claude-code) via [Happy](https://happy.engineering)

Co-Authored-By: Claude <noreply@anthropic.com>
Co-Authored-By: Happy <yesreply@happy.engineering>
