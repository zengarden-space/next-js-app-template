# Secrets Management

This document explains how to manage secrets for your application using the External Secrets Operator.

## ⚠️ IMPORTANT: Manual Secret Application Required

The `secrets-*.yaml` files in this directory **must be applied manually** to the Kubernetes cluster **before deploying the application**. They are **NOT** applied automatically by CI/CD.

## Secret Files

- **`secrets-dev.yaml`** - Development environment secrets (namespace: `secrets`)
- **`secrets-prod.yaml`** - Production environment secrets (namespace: `secrets`)

These files are:
- **Excluded from git** by `.gitignore` (for security)
- **Applied manually** to the `secrets` namespace
- **Referenced** by External Secrets in the application namespace

## Setup Process

### 1. Edit Secret Files

Before first deployment, edit the secret files with your actual values:

**`helm/secrets-dev.yaml`:**
```yaml
apiVersion: v1
kind: Secret
metadata:
  name: dev-next-js-app-template
  namespace: secrets
type: Opaque
stringData:
  # Add your application secrets here
  apiKey: "your-dev-api-key"
  externalServiceUrl: "https://dev.example.com/api"
```

**`helm/secrets-prod.yaml`:**
```yaml
apiVersion: v1
kind: Secret
metadata:
  name: prod-next-js-app-template
  namespace: secrets
type: Opaque
stringData:
  # Production secrets - keep secure!
  apiKey: "your-production-api-key"
  externalServiceUrl: "https://api.example.com"
```

### 2. Apply Secrets to Cluster

Apply the secrets to the `secrets` namespace:

```bash
# Apply development secrets
kubectl apply -f helm/secrets-dev.yaml

# Apply production secrets (if using prod)
kubectl apply -f helm/secrets-prod.yaml
```

### 3. Verify Secret Creation

Verify the secrets were created:

```bash
# Check dev secret
kubectl get secret dev-next-js-app-template -n secrets

# Check prod secret
kubectl get secret prod-next-js-app-template -n secrets
```

### 4. Deploy Application

Now you can deploy the application (push to git, CI/CD will handle the rest).

The External Secrets Operator will:
1. Read from the secrets namespace
2. Create secrets in the application namespace
3. Make them available to your pods

## Secret Flow

```
1. Manual Application
   │
   ├─> helm/secrets-dev.yaml
   │   └─> kubectl apply
   │       └─> Secret: secrets/dev-next-js-app-template
   │
   └─> helm/secrets-prod.yaml
       └─> kubectl apply
           └─> Secret: secrets/prod-next-js-app-template

2. External Secrets Operator (Automatic)
   │
   ├─> ExternalSecret in dev-next-js-app-template namespace
   │   └─> Reads: secrets/dev-next-js-app-template
   │   └─> Creates: dev-next-js-app-template/next-js-app-template-envs-secrets
   │
   └─> ExternalSecret in prod-next-js-app-template namespace
       └─> Reads: secrets/prod-next-js-app-template
       └─> Creates: prod-next-js-app-template/next-js-app-template-envs-secrets

3. Application Deployment (Automatic via ArgoCD)
   │
   └─> Pod mounts: next-js-app-template-envs-secrets
       └─> Environment variables available to app
```

## Derived Secrets (Auto-Generated)

The template also uses **DerivedSecret** for auto-generated passwords (e.g., database passwords). These are created automatically when `externalSecrets.enabled=true`:

```yaml
# In values.yaml
derivedSecrets:
  jwtSecret: 43           # 43-character random string
  encryptionKey: 32       # 32-character random string

# When PostgreSQL is enabled
postgresql:
  secretPrefix: app
  userPasswordLength: 22    # Auto-generates: appDbUserPassword
  ownerPasswordLength: 22   # Auto-generates: appDbOwnerUserPassword
```

The DerivedSecret resource is created in the `secrets` namespace and automatically generates random strings of specified lengths.

## Security Best Practices

1. **Never commit secrets to git**
   - The `.gitignore` file excludes `helm/secrets-*.yaml`
   - Always keep secrets files local

2. **Use different secrets per environment**
   - Dev and prod should have completely different values
   - Never use dev secrets in production

3. **Rotate secrets regularly**
   - Update secret values in the cluster
   - External Secrets will automatically sync to pods
   - Restart pods to pick up new values: `kubectl rollout restart deployment -n <namespace>`

4. **Limit access**
   - Only authorized personnel should have access to secrets files
   - Use RBAC to control who can read secrets in the cluster

5. **Backup secrets securely**
   - Keep encrypted backups of secret files
   - Store in a secure password manager or vault
   - Don't store in cloud storage unencrypted

## Troubleshooting

### External Secret Not Syncing

Check ExternalSecret status:
```bash
kubectl get externalsecret -n dev-next-js-app-template
kubectl describe externalsecret next-js-app-template-envs-secrets -n dev-next-js-app-template
```

Common issues:
- Secret not created in `secrets` namespace
- Wrong secret name in ExternalSecret reference
- ExternalSecrets Operator not running

### Application Can't Read Secrets

Check if secret exists in app namespace:
```bash
kubectl get secret next-js-app-template-envs-secrets -n dev-next-js-app-template
kubectl describe secret next-js-app-template-envs-secrets -n dev-next-js-app-template
```

Check pod environment variables:
```bash
kubectl exec -it <pod-name> -n dev-next-js-app-template -- env | grep -i secret
```

### Updating Secrets

To update an existing secret:

1. Edit the secret file locally
2. Re-apply to cluster:
   ```bash
   kubectl apply -f helm/secrets-dev.yaml
   ```
3. External Secrets will automatically sync (within `refreshInterval`)
4. Restart pods to use new values:
   ```bash
   kubectl rollout restart deployment next-js-app-template -n dev-next-js-app-template
   ```

## Template Customization

When cloning this template for a new project, update:

1. **Secret names** in `secrets-*.yaml`:
   - `dev-next-js-app-template` → `dev-<your-project-name>`
   - `prod-next-js-app-template` → `prod-<your-project-name>`

2. **Secret fields** in `stringData`:
   - Add/remove fields based on your application needs

3. **DerivedSecret fields** in `values.yaml`:
   - Add custom auto-generated secrets

4. **EnvSecrets mapping** in `values.yaml`:
   ```yaml
   envSecrets:
     API_KEY: "{{ .apiKey }}"
     JWT_SECRET: "{{ .jwtSecret }}"
   ```

## References

- [External Secrets Operator](https://external-secrets.io/)
- [DerivedSecret CRD](https://github.com/yourusername/derived-secret-operator)
- [Kubernetes Secrets](https://kubernetes.io/docs/concepts/configuration/secret/)
