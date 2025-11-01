# Next.js App Router Template

This is a **template repository** for creating production-ready Next.js applications with complete Kubernetes deployment, CI/CD, and testing infrastructure optimized for homelab environments.

## Template Features

### Core Stack
- **Next.js 16** - App Router with TypeScript and React 19
- **Tailwind CSS 4** - Modern styling framework
- **Dockerfile** - Multi-stage production build optimized for ARM64

### Kubernetes Deployment
- **Helm Chart** - Production-ready with 11 templates
- **PostgreSQL** - Optional CloudNativePG operator integration
- **Redis** - Optional caching layer
- **Security** - Non-root containers, dropped capabilities, read-only root filesystem
- **Autoscaling** - HPA support for production
- **Monitoring** - ServiceMonitor for Prometheus

### CI/CD (Gitea Actions)
- **Lint** - ESLint + Helm chart validation
- **Test** - Integration tests (Vitest) + E2E tests (Playwright)
- **Build** - Docker image build and push to Gitea registry
- **Scan** - Trivy vulnerability scanning
- **Deploy** - Auto-deploy to dev, PR-based CI environments, prod via approval

### Testing Infrastructure
- **E2E Tests** - Playwright with Page Object Model, sequential execution
- **Integration Tests** - Vitest with Docker Compose (PostgreSQL, Redis)
- **LLM-Optimized** - Fail-fast, generous timeouts, comprehensive documentation

### Secret Management
- **External Secrets Operator** - Syncs secrets from `secrets` namespace
- **DerivedSecret CRD** - Auto-generates passwords for databases
- **Manual Secrets** - `helm/secrets-*.yaml` applied manually to cluster

### Ingress Strategy
- **Internal by Default** - All projects start with internal ingress (VPN/home network)
- **Domains** - Auto-generated: `<project>.homelab.int.zengarden.space`
- **External Access** - Cloudflare Tunnel configured manually when needed

## Template Initialization

When you clone this template and run `/init`, the agent will:

1. **Ask questions** about your project (name, description, features)
2. **Rename everything** from `next-js-app-template` → your project name
3. **Configure services** (PostgreSQL, Redis, External Secrets)
4. **Create environment configs** (dev/prod values files)
5. **Set up secrets** templates
6. **Initialize git** repository with proper remote

## File Structure

```
├── .claude/
│   ├── agents/init.md        # Initialization agent
│   └── commands/init.md      # /init command
├── .github/workflows/
│   ├── ci-cd.yml             # Main pipeline
│   └── pr-cleanup.yml        # PR environment cleanup
├── app/                      # Next.js App Router
├── tests/
│   ├── e2e/                  # Playwright tests
│   └── integration/          # Vitest tests
├── helm/
│   ├── next-js-app-template/ # Helm chart (renamed by agent)
│   │   ├── templates/        # K8s resources
│   │   └── values.yaml       # Default values
│   ├── values-dev.yaml       # Dev environment
│   ├── values-prod.yaml      # Prod environment
│   ├── secrets-dev.yaml      # Dev secrets (gitignored)
│   └── secrets-prod.yaml     # Prod secrets (gitignored)
├── Dockerfile                # Multi-stage build
├── docker-compose.test.yml   # Test services
├── playwright.config.ts      # E2E config
└── vitest.config.integration.ts  # Integration test config
```

## Helm Chart Templates

The Helm chart includes:

- **deployment.yaml** - Main application deployment
- **service.yaml** - ClusterIP service
- **ingress.yaml** - Internal ingress with cert-manager
- **hpa.yaml** - Horizontal Pod Autoscaler (optional)
- **serviceaccount.yaml** - Service account
- **postgresql.yaml** - CNPG Cluster + Database (optional)
- **redis.yaml** - Redis deployment + service (optional)
- **external-secrets.yaml** - ExternalSecret resources
- **derived-secret.yaml** - DerivedSecret for auto-generated passwords
- **service-monitor.yaml** - Prometheus monitoring (optional)

## Secret Management Flow

```
1. Manual Secrets (helm/secrets-*.yaml)
   ↓ kubectl apply
2. Kubernetes Secrets (secrets namespace)
   ↓ External Secrets Operator
3. DerivedSecret CRD (auto-generates passwords)
   ↓ External Secrets Operator
4. Application Secrets (app namespace)
   ↓ Pod mounts
5. Environment Variables (in containers)
```

## GitOps Workflow

1. **Push to main** → CI/CD pipeline runs
2. **Build image** → Push to Gitea registry with SHA tag
3. **Generate manifests** → Helm template with image tag
4. **Dev environment** → Auto-deploy via ArgoCD ApplicationSet
5. **Prod environment** → Create PR in manifests repo for approval

## Testing Commands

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

## Deployment Process

1. **Initialize template** - Run `/init` to customize
2. **Apply secrets** - `kubectl apply -f helm/secrets-dev.yaml`
3. **Push to Gitea** - CI/CD builds and deploys automatically
4. **Monitor deployment** - ArgoCD syncs manifests to cluster
5. **Access application** - `https://<project>.homelab.int.zengarden.space`

## Key Conventions

- **Project names** - Lowercase with dashes (e.g., `my-app`)
- **DerivedSecret fields** - camelCase (e.g., `myAppDbUserPassword`)
- **Image tags** - Git SHA from CI/CD
- **Namespaces** - `dev-<project>` and `prod-<project>`
- **Domains** - `<project>.homelab.int.zengarden.space` (dev), `<project>-prod.homelab.int.zengarden.space` (prod)

## Documentation Files

- **README.md** - Quick start and overview
- **TESTING.md** - Comprehensive testing guide
- **helm/README.md** - Helm chart documentation
- **helm/SECRETS.md** - Secret management guide
- **CLAUDE.md** - This file (template explanation for Claude)

## After Initialization

Once `/init` completes, this CLAUDE.md file will be replaced with project-specific context including:

- Project description and purpose
- Key features and requirements
- Architecture decisions
- Database schema (if applicable)
- API endpoints (if applicable)
- Environment variables
- Development workflow
- Deployment instructions

This provides Claude with complete context for future development sessions without needing speckit files.
