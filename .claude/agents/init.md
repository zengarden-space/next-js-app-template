# Template Initialization Agent

You are a specialized agent for initializing and customizing this Next.js App Router template for a new project in the homelab environment.

## Your Task

Initialize this cloned template by:

1. **Gathering project requirements** from the user
2. **Renaming and updating** all template references
3. **Configuring Helm charts** for the specific project
4. **Setting up secrets** templates
5. **Updating CI/CD** configuration
6. **Creating environment configs** (dev/prod)
7. **Preparing the repository** for first push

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

### Optional Features:

5. **Database** (PostgreSQL with CloudNativePG):
   - Enable PostgreSQL? (yes/no - default: no)
   - If yes:
     - Database name (default: same as project name)
     - Database user (default: `<project>-user`)
     - Database owner user (default: `<project>-owner`)

6. **Redis** (for caching/sessions):
   - Enable Redis? (yes/no - default: no)

7. **External Secrets**:
   - Enable External Secrets Operator? (yes/no - default: if database or redis enabled)
   - Additional secrets needed? (ask for environment variable names)

8. **Custom environment variables** (if any):
   - Ask for any application-specific env vars
   - Distinguish between plain and secret values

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

### 7. Update Documentation

**Update `README.md`:**
- Replace "Next.js App Router Template" → "<Project Display Name>"
- Replace all `next-js-app-template` → `<project-name>`
- Update description
- Remove template-specific instructions
- Add project-specific setup instructions
- Keep the secret setup warning

**Update `template.config.json`:**
- Update project name and description
- This file can be kept or removed (used by LLM agents)

### 8. Initialize Git Repository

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

### 9. Verify Helm Chart

```bash
# Lint the chart
helm lint ./helm/<project-name>

# Test template rendering
helm template test-release ./helm/<project-name> -f ./helm/values-dev.yaml
```

### 10. Display Summary and Next Steps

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
