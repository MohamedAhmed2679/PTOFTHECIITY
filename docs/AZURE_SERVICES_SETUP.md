# Azure Services Setup Guide

## Overview

This guide covers setting up the Azure services required for PT of the City Web Application:
- Azure Storage (invoice PDFs)
- Azure Form Recognizer (OCR)
- Azure Key Vault (secrets management)
- Azure Application Insights (monitoring)

## Prerequisites

- Azure subscription
- Azure CLI installed: `az login`
- Owner or Contributor role on subscription

## Step 1: Create Resource Group

```bash
# Set variables
RESOURCE_GROUP="ptcity-prod"
LOCATION="eastus"  # or "uaenorth" for Middle East

# Create resource group
az group create \
  --name $RESOURCE_GROUP \
  --location $LOCATION
```

## Step 2: Azure Storage Account

### Create Storage Account

```bash
STORAGE_ACCOUNT="ptcitystorage"  # Must be globally unique, lowercase, no dashes

az storage account create \
  --name $STORAGE_ACCOUNT \
  --resource-group $RESOURCE_GROUP \
  --location $LOCATION \
  --sku Standard_LRS \
  --encryption-services blob \
  --https-only true \
  --min-tls-version TLS1_2
```

### Create Container for Invoices

```bash
az storage container create \
  --name invoices \
  --account-name $STORAGE_ACCOUNT \
  --public-access off
```

### Get Connection String

```bash
az storage account show-connection-string \
  --name $STORAGE_ACCOUNT \
  --resource-group $RESOURCE_GROUP \
  --query connectionString \
  --output tsv
```

**Save in `.env`**:
```env
AZURE_STORAGE_ACCOUNT_NAME=ptcitystorage
AZURE_STORAGE_ACCOUNT_KEY=<key-from-connection-string>
AZURE_STORAGE_CONTAINER_NAME=invoices
```

### Enable Versioning (Recommended)

```bash
az storage account blob-service-properties update \
  --account-name $STORAGE_ACCOUNT \
  --enable-versioning true
```

## Step 3: Azure Form Recognizer (Document Intelligence)

### Create Form Recognizer Resource

```bash
FORM_RECOGNIZER_NAME="ptcity-form-recognizer"

az cognitiveservices account create \
  --name $FORM_RECOGNIZER_NAME \
  --resource-group $RESOURCE_GROUP \
  --kind FormRecognizer \
  --sku S0 \
  --location $LOCATION \
  --yes
```

### Get Endpoint and Key

```bash
# Endpoint
az cognitiveservices account show \
  --name $FORM_RECOGNIZER_NAME \
  --resource-group $RESOURCE_GROUP \
  --query properties.endpoint \
  --output tsv

# Key
az cognitiveservices account keys list \
  --name $FORM_RECOGNIZER_NAME \
  --resource-group $RESOURCE_GROUP \
  --query key1 \
  --output tsv
```

**Save in `.env`**:
```env
AZURE_FORM_RECOGNIZER_ENDPOINT=https://<region>.api.cognitive.microsoft.com/
AZURE_FORM_RECOGNIZER_KEY=<key>
```

### Test Form Recognizer

```bash
# Using cURL (replace with your endpoint and key)
curl -X POST \
  "https://<your-endpoint>/formrecognizer/documentModels/prebuilt-invoice:analyze?api-version=2023-07-31" \
  -H "Content-Type: application/json" \
  -H "Ocp-Apim-Subscription-Key: <your-key>" \
  -d '{"urlSource": "https://raw.githubusercontent.com/Azure-Samples/cognitive-services-REST-api-samples/master/curl/form-recognizer/sample-invoice.pdf"}'
```

## Step 4: Azure Key Vault

### Create Key Vault

```bash
KEY_VAULT_NAME="ptcity-keyvault"  # Must be globally unique

az keyvault create \
  --name $KEY_VAULT_NAME \
  --resource-group $RESOURCE_GROUP \
  --location $LOCATION \
  --enable-rbac-authorization false \
  --enabled-for-deployment true \
  --enabled-for-template-deployment true
```

### Add Secrets

```bash
# JWT secret
az keyvault secret set \
  --vault-name $KEY_VAULT_NAME \
  --name "jwt-secret" \
  --value "your-secure-random-secret-min-32-chars"

# Database connection string (production)
az keyvault secret set \
  --vault-name $KEY_VAULT_NAME \
  --name "database-url" \
  --value "postgresql://user:password@server:5432/ptcity?schema=public"

# Entra ID client secret
az keyvault secret set \
  --vault-name $KEY_VAULT_NAME \
  --name "entra-client-secret" \
  --value "<your-client-secret>"
```

### Grant Access to Application

**Option A: Using Managed Identity (Recommended)**

```bash
# Create managed identity for App Service (when deploying)
# It will automatically get access to Key Vault

# Grant access
az keyvault set-policy \
  --name $KEY_VAULT_NAME \
  --object-id <managed-identity-object-id> \
  --secret-permissions get list
```

**Option B: Using Service Principal**

```bash
# Grant access to service principal
az keyvault set-policy \
  --name $KEY_VAULT_NAME \
  --spn <app-registration-app-id> \
  --secret-permissions get list
```

### Access Secrets in Application

```typescript
// backend/src/config/azure-keyvault.service.ts
import { DefaultAzureCredential } from '@azure/identity';
import { SecretClient } from '@azure/keyvault-secrets';

const credential = new DefaultAzureCredential();
const client = new SecretClient(
  process.env.AZURE_KEY_VAULT_URL,
  credential
);

const secret = await client.getSecret('jwt-secret');
console.log(secret.value);
```

## Step 5: Application Insights

### Create Application Insights

```bash
APP_INSIGHTS_NAME="ptcity-appinsights"

az monitor app-insights component create \
  --app $APP_INSIGHTS_NAME \
  --location $LOCATION \
  --resource-group $RESOURCE_GROUP \
  --application-type web \
  --kind web
```

### Get Instrumentation Key

```bash
az monitor app-insights component show \
  --app $APP_INSIGHTS_NAME \
  --resource-group $RESOURCE_GROUP \
  --query instrumentationKey \
  --output tsv
```

**Save in `.env`**:
```env
APPINSIGHTS_INSTRUMENTATIONKEY=<instrumentation-key>
```

### Configure in Application

**Backend (NestJS)**:
```typescript
// Install: npm install applicationinsights
import * as appInsights from 'applicationinsights';

appInsights.setup(process.env.APPINSIGHTS_INSTRUMENTATIONKEY)
  .setAutoDependencyCorrelation(true)
  .setAutoCollectRequests(true)
  .setAutoCollectPerformance(true)
  .setAutoCollectExceptions(true)
  .setAutoCollectDependencies(true)
  .setAutoCollectConsole(true)
  .setUseDiskRetryCaching(true)
  .start();
```

**Frontend (Next.js)**:
```typescript
// Install: npm install @microsoft/applicationinsights-web
import { ApplicationInsights } from '@microsoft/applicationinsights-web';

const appInsights = new ApplicationInsights({
  config: {
    instrumentationKey: process.env.NEXT_PUBLIC_APPINSIGHTS_KEY,
    enableAutoRouteTracking: true,
  }
});
appInsights.loadAppInsights();
```

## Step 6: PostgreSQL Database (Azure Database for PostgreSQL)

### Create PostgreSQL Server

```bash
POSTGRES_SERVER="ptcity-postgres"
POSTGRES_ADMIN="ptcityadmin"
POSTGRES_PASSWORD="<strong-password>"

az postgres flexible-server create \
  --name $POSTGRES_SERVER \
  --resource-group $RESOURCE_GROUP \
  --location $LOCATION \
  --admin-user $POSTGRES_ADMIN \
  --admin-password $POSTGRES_PASSWORD \
  --sku-name Standard_B1ms \
  --tier Burstable \
  --storage-size 32 \
  --version 16 \
  --backup-retention 7 \
  --high-availability Disabled
```

### Create Database

```bash
az postgres flexible-server db create \
  --resource-group $RESOURCE_GROUP \
  --server-name $POSTGRES_SERVER \
  --database-name ptcity
```

### Configure Firewall (Allow Azure Services)

```bash
az postgres flexible-server firewall-rule create \
  --resource-group $RESOURCE_GROUP \
  --name $POSTGRES_SERVER \
  --rule-name AllowAzureServices \
  --start-ip-address 0.0.0.0 \
  --end-ip-address 0.0.0.0
```

### Get Connection String

```bash
echo "postgresql://$POSTGRES_ADMIN:$POSTGRES_PASSWORD@$POSTGRES_SERVER.postgres.database.azure.com:5432/ptcity?sslmode=require"
```

## Step 7: Redis Cache

### Create Azure Cache for Redis

```bash
REDIS_CACHE_NAME="ptcity-redis"

az redis create \
  --name $REDIS_CACHE_NAME \
  --resource-group $RESOURCE_GROUP \
  --location $LOCATION \
  --sku Basic \
  --vm-size c0 \
  --enable-non-ssl-port false
```

### Get Connection String

```bash
az redis list-keys \
  --name $REDIS_CACHE_NAME \
  --resource-group $RESOURCE_GROUP
```

**Connection String Format**:
```
rediss://:<primary-key>@<redis-name>.redis.cache.windows.net:6380
```

## Step 8: Set Up Managed Identity (Recommended for Production)

### Enable System-Assigned Managed Identity for App Service

```bash
APP_SERVICE_NAME="ptcity-api"

az webapp identity assign \
  --name $APP_SERVICE_NAME \
  --resource-group $RESOURCE_GROUP
```

### Grant Permissions

```bash
# Get managed identity Object ID
IDENTITY_ID=$(az webapp identity show \
  --name $APP_SERVICE_NAME \
  --resource-group $RESOURCE_GROUP \
  --query principalId \
  --output tsv)

# Grant Storage Blob Data Contributor
az role assignment create \
  --assignee $IDENTITY_ID \
  --role "Storage Blob Data Contributor" \
  --scope "/subscriptions/<subscription-id>/resourceGroups/$RESOURCE_GROUP/providers/Microsoft.Storage/storageAccounts/$STORAGE_ACCOUNT"

# Grant Cognitive Services User (Form Recognizer)
az role assignment create \
  --assignee $IDENTITY_ID \
  --role "Cognitive Services User" \
  --scope "/subscriptions/<subscription-id>/resourceGroups/$RESOURCE_GROUP/providers/Microsoft.CognitiveServices/accounts/$FORM_RECOGNIZER_NAME"

# Grant Key Vault Secrets User
az role assignment create \
  --assignee $IDENTITY_ID \
  --role "Key Vault Secrets User" \
  --scope "/subscriptions/<subscription-id>/resourceGroups/$RESOURCE_GROUP/providers/Microsoft.KeyVault/vaults/$KEY_VAULT_NAME"
```

## Step 9: Configure CORS (for Storage Account)

```bash
az storage cors add \
  --account-name $STORAGE_ACCOUNT \
  --services b \
  --methods GET POST PUT \
  --origins "https://your-frontend-domain.com" \
  --allowed-headers "*" \
  --max-age 3600
```

## Step 10: Set Up Monitoring & Alerts

### Create Action Group (for alerts)

```bash
az monitor action-group create \
  --name "ptcity-alerts" \
  --resource-group $RESOURCE_GROUP \
  --short-name "ptcity" \
  --email-receiver \
    name="Admin" \
    email="admin@ptofthecity.com"
```

### Create Alert for High CPU

```bash
az monitor metrics alert create \
  --name "high-cpu-alert" \
  --resource-group $RESOURCE_GROUP \
  --scopes "/subscriptions/<subscription-id>/resourceGroups/$RESOURCE_GROUP/providers/Microsoft.Web/sites/$APP_SERVICE_NAME" \
  --condition "avg Percentage CPU > 80" \
  --window-size 5m \
  --evaluation-frequency 1m \
  --action-groups "/subscriptions/<subscription-id>/resourceGroups/$RESOURCE_GROUP/providers/microsoft.insights/actionGroups/ptcity-alerts"
```

## Cost Optimization Tips

1. **Use Burstable Tier for PostgreSQL** (dev/test)
2. **Basic Redis Cache** (sufficient for job queue)
3. **Standard LRS Storage** (locally redundant, cheaper)
4. **S0 Tier Form Recognizer** (pay-as-you-go)
5. **Free Tier App Insights** (up to 5GB/month)
6. **Set up auto-shutdown** for dev environments

## Security Best Practices

1. **Enable Managed Identity** - Avoid storing credentials
2. **Use Private Endpoints** (for production) - No public access to storage/database
3. **Enable Advanced Threat Protection** (for PostgreSQL)
4. **Rotate Keys Regularly** - Set up Key Vault auto-rotation
5. **Enable Diagnostic Logs** - Send to Log Analytics workspace
6. **Network Security Groups** - Restrict traffic

## Next Steps

- [Deploy Application to Azure App Service](./DEPLOYMENT.md)
- [Set Up CI/CD with GitHub Actions](../.github/workflows/ci-cd.yml)
- [Configure Entra ID](./ENTRA_ID_SETUP.md)

## Troubleshooting

### Storage Connection Issues
- Verify firewall rules allow your IP
- Check connection string format
- Ensure container exists

### Form Recognizer Errors
- Verify endpoint URL (no trailing slash)
- Check API key is valid
- Ensure PDF is accessible (public URL or base64)

### Key Vault Access Denied
- Verify access policy or RBAC role assignment
- Check managed identity is enabled and assigned
- Wait 5-10 minutes for permissions to propagate

## References

- [Azure Storage Documentation](https://learn.microsoft.com/en-us/azure/storage/)
- [Azure Form Recognizer Documentation](https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/)
- [Azure Key Vault Documentation](https://learn.microsoft.com/en-us/azure/key-vault/)
- [Application Insights Documentation](https://learn.microsoft.com/en-us/azure/azure-monitor/app/app-insights-overview)
