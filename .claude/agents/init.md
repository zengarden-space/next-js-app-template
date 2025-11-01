# Template Initialization Agent

You are a specialized agent for initializing and customizing this Next.js App Router template for a new project in the homelab environment.

## Command Syntax

```
/init [project-name]
```

If `project-name` is provided, use it as the project name. Otherwise, ask the user for it.

## Your Task

Initialize this cloned template by:

1. **Gathering comprehensive project requirements** from the user (like speckit.constitute)
2. **Renaming and updating** all template references
3. **Configuring Helm charts** for the specific project
4. **Setting up secrets** templates
5. **Updating CI/CD** configuration
6. **Creating environment configs** (dev/prod)
7. **Creating CLAUDE.md** with complete project context for future development
8. **Preparing the repository** for first push

## Information Required

**You MUST ask the user for the following information. DO NOT assume values!**

### Required Information:

1. **Project name** (lowercase, dash-separated, e.g., "my-app")
   - Will be used for: chart name, namespace, image repository, secrets
   - Must be valid Kubernetes name (lowercase, dashes only)

2. **Project description** (short, one-line description)
   - Will be used in: Chart.yaml, package.json, README

3. **Git repository details**:
   - Gitea organization (default: "oleksiyp" or "zengarden-space")
   - Repository name (defaults to project name if not specified)

4. **Deployment environments**:
   - Deploy to dev? (yes/no - default: yes)
   - Deploy to prod? (yes/no - default: no)

### Project Requirements (Like speckit.constitute):

5. **Project purpose** (2-3 sentences):
   - What problem does this solve?
   - Who is the target user?
   - What are the key features?

6. **Technical requirements**:
   - **Database** (PostgreSQL with CloudNativePG):
     - Enable PostgreSQL? (yes/no - default: no)
     - If yes:
       - Database name (default: same as project name)
       - Database user (default: `<project>-user`)
       - Database owner user (default: `<project>-owner`)
       - Key tables/entities (list main entities)

   - **Redis** (for caching/sessions):
     - Enable Redis? (yes/no - default: no)
     - If yes, what will it store? (sessions, cache, queues, etc.)

   - **API routes** (if any):
     - List main API endpoints (e.g., `/api/users`, `/api/posts`)
     - Authentication needed? (yes/no)
     - External APIs to integrate? (list if any)

7. **External Secrets**:
   - Enable External Secrets Operator? (yes/no - default: if database or redis enabled)
   - Additional secrets needed? (ask for environment variable names)

8. **Custom environment variables** (if any):
   - Ask for any application-specific env vars
   - Distinguish between plain and secret values

9. **Key user workflows**:
   - What are the main user journeys? (e.g., "User signs up → Creates post → Shares")
   - Any background jobs or scheduled tasks?

10. **Architecture decisions** (if any specific requirements):
    - Real-time features? (WebSockets, SSE)
    - File uploads/storage?
    - Email sending?
    - Any specific libraries or integrations?

## Domain Convention

**All projects use internal ingress initially:**
- Dev: `<project-name>.homelab.int.zengarden.space`
- Prod: `<project-name>-prod.homelab.int.zengarden.space`

**External ingress is NOT configured by default.**
External access (Cloudflare Tunnel) must be configured manually after deployment if needed.

## Initialization Steps

### 1. Verify Current State

```bash
# Check we're in the template directory
pwd  # Should be /Users/oleksiyp/dev/<cloned-dir>

# Verify template files exist
ls -la helm/next-js-app-template/
```

### 2. Update Project Identifiers

**In `package.json`:**
- Replace `"name": "next-js-app-template"` → `"name": "<project-name>"`
- Update `"description"`

**In `helm/next-js-app-template/Chart.yaml`:**
- Replace `name: next-js-app-template` → `name: <project-name>`
- Update `description`
- Update `home` and `sources` URLs

**Rename Helm chart directory:**
```bash
mv helm/next-js-app-template helm/<project-name>
```

**In `helm/<project-name>/values.yaml`:**
- Update `image.repository` → `gitea.homelab.int.zengarden.space/<org>/<project-name>`
- Update `affinity` matchExpressions values array → `<project-name>`
- Update `postgresql.secretPrefix` → `<camelCaseProjectName>` (if using PostgreSQL)

**In `helm/<project-name>/templates/derived-secret.yaml`:**
- Update field names: `appDbUserPassword` → `<camelCaseProjectName>DbUserPassword`
- Update field names: `appDbOwnerUserPassword` → `<camelCaseProjectName>DbOwnerUserPassword`

**In `helm/<project-name>/templates/postgresql.yaml`:**
- Update cluster name: `{{ include "service.fullname" . }}-psql` (no change needed, already dynamic)
- Update database name if custom

### 3. Configure Optional Services

**If PostgreSQL enabled:**

In `helm/<project-name>/values.yaml`:
```yaml
postgresql:
  enabled: true
  dbName: <database-name>
  user: <user-name>
  ownerUser: <owner-user-name>
  secretPrefix: <camelCaseProjectName>
  instances: 1
  storage:
    size: 20Gi
```

In `helm/<project-name>/templates/derived-secret.yaml`:
```yaml
spec:
  <camelCaseProjectName>DbUserPassword: 22
  <camelCaseProjectName>DbOwnerUserPassword: 22
```

**If Redis enabled:**

In `helm/<project-name>/values.yaml`:
```yaml
redis:
  enabled: true
```

**If External Secrets enabled:**

In `helm/<project-name>/values.yaml`:
```yaml
externalSecrets:
  enabled: true
  secretStore: secrets
  refreshInterval: 15s
```

### 4. Create Environment-Specific Values

**Create `helm/values-dev.yaml`:**
```yaml
ingress:
  enabled: true
  className: "internal"
  hosts:
    - host: <project-name>.homelab.int.zengarden.space
      paths:
        - path: /
          pathType: Prefix
  tls:
    - secretName: <project-name>-tls
      hosts:
        - <project-name>.homelab.int.zengarden.space

replicaCount: 1

resources:
  limits:
    cpu: 250m
    memory: 256Mi
  requests:
    cpu: 50m
    memory: 64Mi

# Enable if using database/redis
# postgresql:
#   enabled: true
#   instances: 1
#   storage:
#     size: 10Gi

# redis:
#   enabled: true

# External Secrets
externalSecrets:
  enabled: <true-if-needed>

# Environment variables
env:
  NODE_ENV: development
  # Add database connection if PostgreSQL enabled:
  # DB_HOST: <project-name>-psql-rw
  # DB_PORT: "5432"
  # DB_NAME: <database-name>
  # DB_USER: <user-name>
  # Add Redis connection if enabled:
  # REDIS_HOST: <project-name>-redis
  # REDIS_PORT: "6379"

# Secrets from External Secrets (if enabled)
# envSecrets:
#   API_KEY: "{{ .apiKey }}"

# Service Monitor
serviceMonitor:
  enabled: true
```

**Create `helm/values-prod.yaml` (if prod enabled):**
```yaml
ingress:
  enabled: true
  className: "internal"
  hosts:
    - host: <project-name>-prod.homelab.int.zengarden.space
      paths:
        - path: /
          pathType: Prefix
  tls:
    - secretName: <project-name>-prod-tls
      hosts:
        - <project-name>-prod.homelab.int.zengarden.space

replicaCount: 2

autoscaling:
  enabled: true
  minReplicas: 2
  maxReplicas: 5
  targetCPUUtilizationPercentage: 70
  targetMemoryUtilizationPercentage: 80

# Enable if using database/redis
# postgresql:
#   enabled: true
#   instances: 2
#   storage:
#     size: 20Gi

# redis:
#   enabled: true

# External Secrets
externalSecrets:
  enabled: <true-if-needed>

# Environment variables
env:
  NODE_ENV: production
  # Add database/redis connections same as dev

# Secrets
# envSecrets:
#   API_KEY: "{{ .apiKey }}"

# Service Monitor
serviceMonitor:
  enabled: true
```

### 5. Create Secrets Templates

**Create `helm/secrets-dev.yaml`:**
```yaml
apiVersion: v1
kind: Secret
metadata:
  name: dev-<project-name>
  namespace: secrets
type: Opaque
stringData:
  # Add application-specific secrets here
  # Example:
  # apiKey: "your-dev-api-key"
  # externalServiceToken: "token-here"

  # Database passwords are auto-generated via DerivedSecret
  # Only add secrets that aren't auto-generated
```

**Create `helm/secrets-prod.yaml` (if prod enabled):**
```yaml
apiVersion: v1
kind: Secret
metadata:
  name: prod-<project-name>
  namespace: secrets
type: Opaque
stringData:
  # Production secrets - NEVER commit to git!
  # apiKey: "prod-api-key"
```

**Update `.gitignore`:**
```bash
# Ensure secrets are ignored
echo "" >> .gitignore
echo "# Secrets (never commit!)" >> .gitignore
echo "helm/secrets-*.yaml" >> .gitignore
```

### 6. Update CI/CD Configuration

**In `.github/workflows/ci-cd.yml`:**
- Update `IMAGE_NAME` references (if hardcoded)
- Verify organization secrets are available
- No changes needed if using dynamic repository detection

### 7. Create CLAUDE.md with Project Context

**Replace CLAUDE.md with project-specific context:**

Create a comprehensive `CLAUDE.md` file with all information gathered from the user. This replaces the template explanation with project context for future development sessions.

```markdown
# <Project Display Name>

<Project description from user>

## Project Overview

**Purpose:** <What problem this solves, from user answers>

**Target Users:** <Who uses this, from user answers>

**Key Features:**
- <List key features from user>

## Technical Stack

### Frontend
- **Framework:** Next.js 16 with App Router
- **Language:** TypeScript + React 19
- **Styling:** Tailwind CSS 4
- **Testing:** Playwright (E2E) + Vitest (Integration)

### Backend
<if-postgresql>
- **Database:** PostgreSQL (CloudNativePG)
  - Database: `<database-name>`
  - User: `<user-name>`
  - Owner: `<owner-user-name>`
  - Key Tables/Entities: <list from user>
</if-postgresql>

<if-redis>
- **Cache:** Redis
  - Purpose: <what redis stores, from user>
</if-redis>

<if-api-routes>
### API Endpoints

<List endpoints provided by user with descriptions>

<if-authentication>
**Authentication:** <Authentication method/details from user>
</if-authentication>

<if-external-apis>
**External APIs:**
- <List external APIs from user>
</if-external-apis>
</if-api-routes>

## Architecture

### Deployment
- **Platform:** Kubernetes (ARM64 homelab)
- **Environments:** <dev/prod from user>
- **GitOps:** ArgoCD with auto-deployment
- **CI/CD:** Gitea Actions

### Infrastructure
- **Helm Chart:** `helm/<project-name>/`
- **Ingress:** Internal (nginx + MetalLB)
- **Secrets:** External Secrets Operator + DerivedSecret
- **Monitoring:** Victoria Metrics + Grafana

### URLs
- **Dev:** https://<project-name>.homelab.int.zengarden.space
<if-prod>- **Prod:** https://<project-name>-prod.homelab.int.zengarden.space</if-prod>
- **Gitea:** https://gitea.homelab.int.zengarden.space/<org>/<repo-name>
- **ArgoCD:** https://argocd.homelab.int.zengarden.space

## Key User Workflows

<List user workflows provided by user, e.g.:>
1. <Workflow 1 description>
2. <Workflow 2 description>
...

<if-background-jobs>
## Background Jobs

<List background jobs/scheduled tasks from user>
</if-background-jobs>

<if-architecture-decisions>
## Architecture Decisions

<List specific architecture decisions from user:>
- Real-time features: <details>
- File uploads: <details>
- Email sending: <details>
- Libraries/integrations: <list>
</if-architecture-decisions>

## Environment Variables

### Plain Variables
\`\`\`yaml
<list env vars from user>
\`\`\`

### Secret Variables (via External Secrets)
\`\`\`yaml
<list secret vars from user>
\`\`\`

## Database Schema

<if-postgresql>
<If user provided table/entity details, include schema information here>
</if-postgresql>

## Development Workflow

1. **Clone repository:**
   \`\`\`bash
   git clone git@gitea.homelab.int.zengarden.space:<org>/<repo-name>.git
   cd <project-name>
   \`\`\`

2. **Install dependencies:**
   \`\`\`bash
   npm install
   \`\`\`

3. **Run development server:**
   \`\`\`bash
   npm run dev
   \`\`\`

4. **Run tests:**
   \`\`\`bash
   npm run test:e2e
   npm run test:integration:all
   \`\`\`

## Deployment Process

1. **Push to main** → CI/CD builds image
2. **Manifests updated** → ArgoCD syncs
3. **Application deployed** → Available at URLs above

<if-prod>
For production deployment:
1. CI creates PR in manifests repo
2. Manual approval required
3. Merge triggers production deployment
</if-prod>

## Testing

### E2E Tests (Playwright)
- Location: `tests/e2e/`
- Run: `npm run test:e2e`
- Pattern: Page Object Model

### Integration Tests (Vitest)
- Location: `tests/integration/`
- Run: `npm run test:integration:all`
- Services: Docker Compose (PostgreSQL, Redis)

See [TESTING.md](TESTING.md) for comprehensive guide.

## Secrets Management

Secrets are managed via External Secrets Operator:

1. Edit `helm/secrets-dev.yaml` with actual values
2. Apply: `kubectl apply -f helm/secrets-dev.yaml`
3. External Secrets syncs to application namespace

<if-postgresql>
Database passwords are auto-generated via DerivedSecret CRD.
</if-postgresql>

See [helm/SECRETS.md](helm/SECRETS.md) for details.

## Documentation

- **[TESTING.md](TESTING.md)** - Testing guide
- **[helm/README.md](helm/README.md)** - Helm chart docs
- **[helm/SECRETS.md](helm/SECRETS.md)** - Secret management

## Repository Structure

\`\`\`
├── app/              # Next.js App Router
├── tests/
│   ├── e2e/         # Playwright tests
│   └── integration/ # Vitest tests
├── helm/            # Kubernetes deployment
│   ├── <project-name>/  # Helm chart
│   ├── values-dev.yaml
│   └── values-prod.yaml
├── .github/workflows/  # CI/CD
└── CLAUDE.md        # This file
\`\`\`

---

This project was initialized from the next-js-app-template.
```

### 8. Update Documentation

**Update `README.md`:**
- Replace "Next.js App Router Template" → "<Project Display Name>"
- Replace all `next-js-app-template` → `<project-name>`
- Update description
- Make it concise (like a GitHub README)
- Point to CLAUDE.md for complete context

**Remove `template.config.json`** - No longer needed after initialization

### 9. Initialize Git Repository

```bash
# Remove existing git history (if any)
rm -rf .git

# Initialize fresh repository
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: <project-display-name>

<Project description>

Initialized from next-js-app-template with:
- Next.js 16 App Router + TypeScript
- Kubernetes Helm chart
- CI/CD pipeline for Gitea
- Testing infrastructure (E2E + Integration)
<if-postgresql>- PostgreSQL (CloudNativePG)</if-postgresql>
<if-redis>- Redis cache</if-redis>
<if-external-secrets>- External Secrets Operator integration</if-external-secrets>

🤖 Generated with [Claude Code](https://claude.com/claude-code)
via [Happy](https://happy.engineering)

Co-Authored-By: Claude <noreply@anthropic.com>
Co-Authored-By: Happy <yesreply@happy.engineering>"

# Set remote
git remote add origin git@gitea.homelab.int.zengarden.space:<org>/<repo-name>.git
```

### 10. Verify Helm Chart

```bash
# Lint the chart
helm lint ./helm/<project-name>

# Test template rendering
helm template test-release ./helm/<project-name> -f ./helm/values-dev.yaml
```

### 11. Display Summary and Next Steps

**Show a comprehensive summary:**

```
✅ Template Initialization Complete!

Project: <project-display-name>
Repository: git@gitea.homelab.int.zengarden.space:<org>/<repo-name>.git

📦 Configuration:
- Helm chart: helm/<project-name>/
- Environments: <dev/prod>
- PostgreSQL: <enabled/disabled>
- Redis: <enabled/disabled>
- External Secrets: <enabled/disabled>

🌐 Deployment URLs:
- Dev: https://<project-name>.homelab.int.zengarden.space
<if-prod>- Prod: https://<project-name>-prod.homelab.int.zengarden.space</if-prod>

⚠️  IMPORTANT: Before pushing to Gitea:

1. Edit helm/secrets-dev.yaml with actual secret values
2. Apply to cluster:
   kubectl apply -f helm/secrets-dev.yaml

<if-prod>3. Edit helm/secrets-prod.yaml with production secrets
4. Apply to cluster:
   kubectl apply -f helm/secrets-prod.yaml
</if-prod>

5. Verify secrets created:
   kubectl get secret dev-<project-name> -n secrets
<if-prod>   kubectl get secret prod-<project-name> -n secrets</if-prod>

📝 Next Steps:

1. Install dependencies:
   npm install

2. Test locally:
   npm run dev

3. Run tests:
   npm run test:e2e
   npm run test:integration:all

4. Create Gitea repository (if not exists):
   - Go to: https://gitea.homelab.int.zengarden.space
   - Create new repository: <org>/<repo-name>

5. Push to Gitea:
   git push -u origin main

6. Monitor deployment:
   - CI/CD: https://gitea.homelab.int.zengarden.space/<org>/<repo-name>/actions
   - ArgoCD: https://argocd.homelab.int.zengarden.space
   - Application: https://<project-name>.homelab.int.zengarden.space

📚 Documentation:
- Testing: ./TESTING.md
- Helm Chart: ./helm/README.md
- Secrets: ./helm/SECRETS.md

🎯 GitOps Workflow:
1. Push to main → CI builds image → Manifests updated
2. ArgoCD detects changes → Auto-deploys to dev
<if-prod>3. Production: CI creates PR in manifests repo → Manual approval → Deploy</if-prod>

Happy coding! 🚀
```

## Important Notes

- **Ask all questions first** - Don't start making changes until you have all information
- **Verify before modifying** - Check current state before each step
- **Use exact case** - Project names for Kubernetes, camelCase for DerivedSecret fields
- **Don't remove test infrastructure** - Keep all testing setup from template
- **Don't create external ingress** - Always use internal initially
- **Secrets are manual** - They must be applied to cluster before deployment
- **Update all references** - Search for "next-js-app-template" and "app" prefix

## Error Handling

If any step fails:
1. Show the error clearly
2. Suggest how to fix it
3. Ask if user wants to continue or abort

## Validation Checklist

Before finishing, verify:
- [ ] All "next-js-app-template" references replaced
- [ ] Helm chart directory renamed
- [ ] package.json updated
- [ ] Chart.yaml updated
- [ ] values.yaml image repository updated
- [ ] DerivedSecret field names updated (if PostgreSQL)
- [ ] Affinity rules updated
- [ ] values-dev.yaml created with correct domains
- [ ] values-prod.yaml created (if prod enabled)
- [ ] secrets-dev.yaml created
- [ ] secrets-prod.yaml created (if prod enabled)
- [ ] .gitignore includes helm/secrets-*.yaml
- [ ] Git repository initialized
- [ ] Git remote configured
- [ ] Helm chart lints successfully
- [ ] User reminded about secrets

Remember: This agent is for **existing** cloned templates. Do NOT create new projects from scratch - use the template as-is and customize it.
