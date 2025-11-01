# Next.js App Router Template for Homelab

Production-ready Next.js App Router template with complete Kubernetes deployment, CI/CD, and testing infrastructure optimized for homelab environments.

## 🚀 Quick Start

**After cloning this template, initialize it for your project:**

Use the `/init` command or ask Claude to "initialize this template". The agent will:
- Ask you questions about your project
- Rename all template references
- Configure Helm charts and CI/CD
- Set up optional services (PostgreSQL, Redis)
- Create environment configs
- Initialize git repository

## ⚠️ Manual Setup After Initialization

**After running `/init`, you must apply secrets to the cluster before deploying:**

```bash
# 1. Edit secret files with your actual values
vim helm/secrets-dev.yaml
vim helm/secrets-prod.yaml

# 2. Apply secrets to the 'secrets' namespace
kubectl apply -f helm/secrets-dev.yaml
kubectl apply -f helm/secrets-prod.yaml

# 3. Verify secrets were created
kubectl get secret dev-next-js-app-template -n secrets
kubectl get secret prod-next-js-app-template -n secrets
```

**The application will fail to start if secrets are not created first!**

See [helm/SECRETS.md](helm/SECRETS.md) for detailed secret management documentation.

## Features

### Core Application
- **Next.js 16** with App Router and TypeScript
- **Tailwind CSS 4** for styling
- **ESLint** configured
- **React 19** with latest features

### Kubernetes Deployment
- **Helm Chart** with production-ready templates
- **Optional PostgreSQL** using CloudNativePG operator
- **Optional Redis** for caching
- **Security hardened** containers (non-root, dropped capabilities)
- **Horizontal Pod Autoscaling** support
- **Service monitoring** (Prometheus compatible)

### CI/CD Pipeline
- **Gitea Actions** workflow
- **Automated testing** (lint, build, E2E, integration)
- **Trivy security scanning**
- **Auto-deployment** to dev environment
- **PR-based deployments** to CI environments
- **Production deployment** via PR approval

### Testing Infrastructure
- **E2E Tests** with Playwright (Page Object Model)
- **Integration Tests** with Vitest + Docker Compose
- **LLM-optimized** (fail-fast, generous timeouts, sequential execution)
- **Comprehensive documentation** in [TESTING.md](TESTING.md)

### Secret Management
- **External Secrets Operator** integration
- **DerivedSecret CRD** for auto-generated passwords
- **CNPG-compatible** database credentials
- **Namespace-based isolation**

## Quick Start

### Local Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run tests
npm run test:e2e              # E2E tests
npm run test:integration:all  # Integration tests with Docker services
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

### Deploy to Kubernetes

1. **Apply secrets** (see important note above)

2. **Install with Helm:**
   ```bash
   # Development environment
   helm install my-app ./helm/next-js-app-template -f ./helm/values-dev.yaml

   # Production environment
   helm install my-app ./helm/next-js-app-template -f ./helm/values-prod.yaml
   ```

3. **Enable optional services:**
   ```bash
   # With PostgreSQL and Redis
   helm install my-app ./helm/next-js-app-template \
     -f ./helm/values-prod.yaml \
     --set postgresql.enabled=true \
     --set redis.enabled=true \
     --set externalSecrets.enabled=true
   ```

## Project Structure

```
├── app/                       # Next.js App Router
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── tests/
│   ├── e2e/                   # Playwright E2E tests
│   │   ├── fixtures/
│   │   ├── pages/            # Page Object Models
│   │   ├── helpers/
│   │   └── *.spec.ts
│   └── integration/           # Vitest integration tests
│       ├── utils/
│       └── *.test.ts
├── helm/
│   ├── next-js-app-template/  # Helm chart
│   │   ├── Chart.yaml
│   │   ├── values.yaml
│   │   └── templates/
│   ├── values-dev.yaml        # Dev environment config
│   ├── values-prod.yaml       # Prod environment config
│   ├── secrets-dev.yaml       # Dev secrets (gitignored)
│   ├── secrets-prod.yaml      # Prod secrets (gitignored)
│   ├── README.md              # Helm documentation
│   └── SECRETS.md             # Secret management guide
├── .github/workflows/
│   ├── ci-cd.yml             # Main CI/CD pipeline
│   └── pr-cleanup.yml        # PR environment cleanup
├── Dockerfile                 # Multi-stage production build
├── docker-compose.test.yml    # Test services (PostgreSQL, Redis)
├── playwright.config.ts       # E2E test configuration
├── vitest.config.integration.ts  # Integration test config
└── TESTING.md                 # Testing documentation
```

## Testing

### E2E Tests (Playwright)

```bash
# Headless (CI mode)
npm run test:e2e

# With browser visible
npm run test:e2e:headed

# Debug mode
npm run test:e2e:debug

# Interactive UI
npm run test:e2e:ui
```

### Integration Tests (Vitest)

```bash
# Run all (auto-manages Docker services)
npm run test:integration:all

# Run tests only
npm run test:integration

# Watch mode
npm run test:integration:watch

# Manual service control
npm run test:integration:setup     # Start Docker services
npm run test:integration:teardown  # Stop Docker services
```

See [TESTING.md](TESTING.md) for comprehensive testing guide.

## Helm Chart Configuration

### Optional Services

**PostgreSQL (CloudNativePG):**
```yaml
postgresql:
  enabled: true
  instances: 2
  storage:
    size: 20Gi
```

**Redis:**
```yaml
redis:
  enabled: true
```

**External Secrets:**
```yaml
externalSecrets:
  enabled: true
```

See [helm/README.md](helm/README.md) for complete Helm documentation.

## Secret Management

Secrets are managed using External Secrets Operator with manual application:

1. **Manual secrets** (`secrets-*.yaml`) - Applied once to `secrets` namespace
2. **DerivedSecrets** - Auto-generated passwords via CRD
3. **External Secrets** - Syncs secrets to application namespace
4. **Pod injection** - Secrets available as environment variables

See [helm/SECRETS.md](helm/SECRETS.md) for detailed instructions.

## CI/CD Pipeline

The CI/CD workflow automatically:

1. **Lints** Helm charts and code
2. **Builds** the application
3. **Runs tests** (integration + E2E)
4. **Scans** for vulnerabilities (Trivy)
5. **Builds and pushes** Docker image
6. **Deploys** to appropriate environment:
   - **Main branch** → Auto-deploy to dev
   - **Pull requests** → Deploy to CI environment
   - **Production** → Create PR in manifests repo for approval

## Environment Variables

Configure via Helm values:

```yaml
# Plain environment variables
env:
  NODE_ENV: production
  DB_HOST: my-app-psql-rw
  DB_PORT: "5432"

# Secrets from External Secrets
envSecrets:
  API_KEY: "{{ .apiKey }}"
  JWT_SECRET: "{{ .jwtSecret }}"
```

## Using This Template

1. **Clone the template:**
   ```bash
   git clone git@gitea.homelab.int.zengarden.space:oleksiyp/next-js-app-template.git my-new-app
   cd my-new-app
   ```

2. **Run initialization agent:**
   - Use `/init` command in Claude Code
   - Or ask: "Initialize this template for my project"
   - The agent will handle all customization automatically

3. **Apply secrets to cluster** (after init):
   ```bash
   kubectl apply -f helm/secrets-dev.yaml
   kubectl apply -f helm/secrets-prod.yaml  # if using prod
   ```

4. **Push to Gitea:**
   ```bash
   git push -u origin main
   ```

The agent automates what used to be manual:
- Renaming all template references
- Updating Helm charts and CI/CD
- Creating environment configs
- Setting up optional services
- Initializing git repository

## Documentation

- [TESTING.md](TESTING.md) - Complete testing guide
- [helm/README.md](helm/README.md) - Helm chart documentation
- [helm/SECRETS.md](helm/SECRETS.md) - Secret management guide

## Architecture

### Development
```
┌─────────────────┐
│   Next.js App   │
│   (1 replica)   │
└────────┬────────┘
         │
    ┌────┴─────┬─────────────┐
    │          │             │
    ▼          ▼             ▼
┌───────┐  ┌───────┐  ┌──────────┐
│ Redis │  │ CNPG  │  │ Ingress  │
│       │  │ Psql  │  │ (nginx)  │
└───────┘  └───────┘  └──────────┘
```

### Production
```
┌──────────────────┐
│  Next.js App     │
│  (2+ replicas)   │
│  + HPA           │
└────────┬─────────┘
         │
    ┌────┴──────┬──────────────┐
    │           │              │
    ▼           ▼              ▼
┌───────┐  ┌────────┐   ┌──────────┐
│ Redis │  │  CNPG  │   │ Ingress  │
│       │  │  Psql  │   │ (nginx)  │
│       │  │(2 inst)│   │ + TLS    │
└───────┘  └────────┘   └──────────┘
```

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [CloudNativePG](https://cloudnative-pg.io/)
- [External Secrets Operator](https://external-secrets.io/)
- [Playwright](https://playwright.dev/)
- [Vitest](https://vitest.dev/)

## Credits

🤖 Generated with [Claude Code](https://claude.com/claude-code) via [Happy](https://happy.engineering)

Co-Authored-By: Claude <noreply@anthropic.com>
Co-Authored-By: Happy <yesreply@happy.engineering>
