# Helm Chart Configuration

This Helm chart deploys the Next.js application to Kubernetes with optional PostgreSQL and Redis support.

## Prerequisites

- Kubernetes cluster (ARM64 compatible)
- Helm 3.12+
- CloudNativePG operator (if using PostgreSQL)

## Optional Services

### PostgreSQL (CloudNativePG)

The chart supports optional PostgreSQL deployment using the CloudNativePG operator.

**Enable PostgreSQL:**

```yaml
postgresql:
  enabled: true
  dbName: app
  user: app-user
  ownerUser: app-owner
  instances: 1
  storage:
    size: 20Gi
  extensions:
    - uuid-ossp
```

**Features:**
- Uses CloudNativePG (CNPG) operator for production-grade PostgreSQL
- Automatic backup and recovery
- High availability with multiple instances
- Managed roles with password secrets
- Extension support

**Connection Details:**

When PostgreSQL is enabled, the database cluster is accessible at:
- **Host:** `<release-name>-psql-rw` (read-write service)
- **Port:** `5432`
- **Database:** Value from `postgresql.dbName`
- **User:** Value from `postgresql.user`

**Password Secrets:**

CNPG requires password secrets for managed roles. Create secrets before deploying:

```bash
# Create user password secret
kubectl create secret generic app-user \
  --from-literal=password=<user-password>

# Create owner user password secret
kubectl create secret generic app-owner \
  --from-literal=password=<owner-password>
```

Or use External Secrets Operator to manage credentials.

### Redis

The chart supports optional Redis deployment for caching and session storage.

**Enable Redis:**

```yaml
redis:
  enabled: true
```

**Features:**
- Redis 7 (Alpine image)
- Security context configured
- Health checks (liveness & readiness)
- EmptyDir storage (ephemeral)
- Resource limits

**Connection Details:**

When Redis is enabled, it's accessible at:
- **Host:** `<release-name>-redis`
- **Port:** `6379`

## Environment Variables

Configure your application to use these services via environment variables:

```yaml
env:
  NODE_ENV: production
  DATABASE_HOST: next-js-app-template-psql-rw
  DATABASE_PORT: "5432"
  DATABASE_NAME: app
  REDIS_HOST: next-js-app-template-redis
  REDIS_PORT: "6379"

# Sensitive data via secrets
envSecrets:
  DATABASE_URL: "{{ .dbConnectionString }}"
  REDIS_URL: "{{ .redisUrl }}"
```

## Installation Examples

### Basic Installation (No Database/Redis)

```bash
helm install my-app ./helm/next-js-app-template \
  -f ./helm/values-dev.yaml
```

### With PostgreSQL

```bash
# Create password secrets first
kubectl create secret generic app-user --from-literal=password=changeme
kubectl create secret generic app-owner --from-literal=password=changeme

# Install with PostgreSQL enabled
helm install my-app ./helm/next-js-app-template \
  -f ./helm/values-dev.yaml \
  --set postgresql.enabled=true \
  --set env.DATABASE_HOST=my-app-psql-rw \
  --set env.DATABASE_NAME=app
```

### With Both PostgreSQL and Redis

```bash
helm install my-app ./helm/next-js-app-template \
  -f ./helm/values-prod.yaml \
  --set postgresql.enabled=true \
  --set redis.enabled=true \
  --set postgresql.instances=2 \
  --set postgresql.storage.size=50Gi
```

## Values Files

- **values.yaml** - Default values with all options
- **values-dev.yaml** - Development environment configuration
- **values-prod.yaml** - Production environment configuration

## Architecture

### Development Environment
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

### Production Environment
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

## CloudNativePG Notes

### Cluster Service Names

CNPG creates multiple services:
- `<cluster-name>-rw` - Read-write service (primary)
- `<cluster-name>-ro` - Read-only service (replicas)
- `<cluster-name>-r` - Any replica service

For this chart: `<release-name>-psql-rw`

### High Availability

For production, use multiple instances:

```yaml
postgresql:
  instances: 2  # or 3 for quorum
```

### Monitoring

CNPG exposes Prometheus metrics. Enable ServiceMonitor:

```yaml
serviceMonitor:
  enabled: true
```

### Backups

Configure backups in CNPG cluster spec (not included in base template):

```yaml
backup:
  barmanObjectStore:
    destinationPath: s3://my-bucket/backups
    s3Credentials:
      ...
```

## Troubleshooting

### PostgreSQL Issues

Check CNPG cluster status:
```bash
kubectl get cluster
kubectl describe cluster <release-name>-psql
```

Check pods:
```bash
kubectl get pods -l cnpg.io/cluster=<release-name>-psql
kubectl logs <pod-name>
```

### Redis Issues

Check Redis pod:
```bash
kubectl get pods -l app.kubernetes.io/component=redis
kubectl logs <redis-pod>
```

Test connection:
```bash
kubectl run -it --rm redis-test --image=redis:7-alpine --restart=Never -- \
  redis-cli -h <release-name>-redis ping
```

### Connection Issues

Verify service DNS:
```bash
kubectl run -it --rm debug --image=busybox --restart=Never -- \
  nslookup <release-name>-psql-rw
```

## Security

- All containers run as non-root users
- Security contexts configured (drop all capabilities)
- Read-only root filesystem where possible
- Seccomp profiles enabled
- Pod security standards compliant

## Upgrading

```bash
helm upgrade my-app ./helm/next-js-app-template \
  -f ./helm/values-prod.yaml
```

**Note:** Database schema migrations should be handled separately.

## Uninstalling

```bash
# This will delete the app but NOT the PostgreSQL data
helm uninstall my-app

# To also delete PostgreSQL cluster and data:
kubectl delete cluster <release-name>-psql
kubectl delete pvc -l cnpg.io/cluster=<release-name>-psql
```
