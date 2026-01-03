# Microsoft Entra ID (Azure AD) Configuration Guide

## Overview

This guide walks through setting up **Microsoft Entra ID (formerly Azure AD)** for OIDC authentication and **Conditional Access** policies for PT of the City Web Application.

## Prerequisites

- Microsoft 365 tenant with Azure AD Premium P1 or P2
- Global Administrator or Application Administrator role
- Users synced or created in Entra ID

## Step 1: Register Application in Entra ID

1. **Navigate to Azure Portal**
   - Go to [portal.azure.com](https://portal.azure.com)
   - Navigate to **Azure Active Directory** (now **Microsoft Entra ID**)

2. **Create App Registration**
   - Go to **App registrations** → **New registration**
   - Name: `PT of the City Web App`
   - Supported account types: **Accounts in this organizational directory only**
   - Redirect URI:
     - Type: **Web**
     - URI: `https://your-domain.com/api/auth/callback`
     - For dev: `http://localhost:3000/api/auth/callback`
   - Click **Register**

3. **Note down IDs**
   - Copy **Application (client) ID**
   - Copy **Directory (tenant) ID**
   - Save these in `.env` as:
     ```
     ENTRA_TENANT_ID=<tenant-id>
     ENTRA_CLIENT_ID=<client-id>
     ```

## Step 2: Create Client Secret

1. **Generate Secret**
   - In your app registration, go to **Certificates & secrets**
   - Click **New client secret**
   - Description: `PT City Web App Secret`
   - Expiry: 24 months (recommended)
   - Click **Add**

2. **Copy Secret Value**
   - **IMPORTANT**: Copy the secret **value** immediately (shown once)
   - Save in `.env`:
     ```
     ENTRA_CLIENT_SECRET=<secret-value>
     ```

## Step 3: Configure API Permissions

1. **Add Permissions**
   - Go to **API permissions** → **Add a permission**
   - Select **Microsoft Graph** → **Delegated permissions**
   - Add:
     - `openid`
     - `profile`
     - `email`
     - `User.Read` (basic profile)
     - `Mail.Read` (for Outlook AP ingestion)
     - `Sites.Read.All` (for SharePoint document ingestion)

2. **Grant Admin Consent**
   - Click **Grant admin consent for [Your Organization]**
   - Confirm

## Step 4: Configure Authentication

1. **Authentication Settings**
   - Go to **Authentication**
   - Under **Implicit grant and hybrid flows**: Leave unchecked (we use Authorization Code + PKCE)
   - Under **Advanced settings**:
     - Allow public client flows: **No**
   - Save changes

2. **Token Configuration (Optional)**
   - Go to **Token configuration**
   - Add optional claims:
     - **ID token**: `email`, `family_name`, `given_name`
     - **Access token**: `groups` (for role mapping)

## Step 5: Set Up Conditional Access Policies

**Requires Azure AD Premium P1 or P2**

### Policy 1: Require MFA for All Users

1. **Create Policy**
   - Navigate to **Security** → **Conditional Access** → **New policy**
   - Name: `PT City - Require MFA`

2. **Assignments**
   - Users: **All users** (or specific group: `PT City Users`)
   - Cloud apps: Select **PT of the City Web App**
   - Conditions: None

3. **Access Controls**
   - Grant: **Grant access**
   - Require: **Require multi-factor authentication**
   - Click **Select**

4. **Enable Policy**
   - Enable policy: **On**
   - Click **Create**

### Policy 2: Block Legacy Authentication

1. **Create Policy**
   - Name: `PT City - Block Legacy Auth`

2. **Assignments**
   - Users: **All users**
   - Cloud apps: Select **PT of the City Web App**
   - Conditions → Client apps:
     - Configure: **Yes**
     - Select: **Exchange ActiveSync clients**, **Other clients**

3. **Access Controls**
   - Grant: **Block access**

4. **Enable Policy: On** → **Create**

### Policy 3: Device Compliance for Finance & Admin Roles

1. **Create Policy**
   - Name: `PT City - Device Compliance (Finance & Admin)`

2. **Assignments**
   - Users: Select groups:
     - `PT City - Finance Analysts`
     - `PT City - Admins`
   - Cloud apps: Select **PT of the City Web App**

3. **Access Controls**
   - Grant: **Grant access**
   - Require: **Require device to be marked as compliant**
   - Click **Select**

4. **Enable Policy: On** → **Create**

### Policy 4: Re-authentication for Privileged Actions (Optional)

Uses **Authentication Context** (requires Azure AD Premium P2)

1. **Create Authentication Context**
   - Go to **Conditional Access** → **Authentication context**
   - Add new context: `Privileged Operations`
   - ID: `c1` (note this)

2. **Create Policy**
   - Name: `PT City - Re-auth for Privileged Actions`

3. **Assignments**
   - Users: **All users**
   - Cloud apps: Select **PT of the City Web App**
   - Conditions → Authentication context: `Privileged Operations`

4. **Session**
   - Sign-in frequency: **Every time**

5. **Enable Policy: On** → **Create**

6. **In Application Code**
   - When user performs privileged action (e.g., transferring invoice to AP, approving timesheet):
     ```typescript
     // Backend: Add to sensitive endpoints
     // Require re-authentication with authentication context
     ```

## Step 6: Assign Users and Groups

1. **Create Security Groups**
   - Navigate to **Groups** → **New group**
   - Create groups for roles:
     - `PT City - Admins`
     - `PT City - Recruiters`
     - `PT City - HR Managers`
     - `PT City - Clinic Managers`
     - `PT City - Providers`
     - `PT City - Billing Clerks`
     - `PT City - Finance Analysts`
     - `PT City - Compliance Officers`

2. **Add Members**
   - Add users to appropriate groups

3. **Map to App Roles**
   - Go to your app registration → **App roles**
   - Create roles matching your application roles
   - Or map groups in application code using group IDs from token claims

## Step 7: Test Authentication

1. **Start Application**
   ```bash
   npm run dev
   ```

2. **Navigate to Login**
   - Go to `http://localhost:3000`
   - Click **Sign In**
   - Should redirect to Entra ID login

3. **Verify**
   - After login, check if user profile loads
   - Verify JWT token contains correct claims:
     - `oid` (user object ID)
     - `preferred_username` (UPN)
     - `name`
     - `email`
     - `roles` or `groups` (if configured)

## Step 8: Production Configuration

### Update Redirect URIs

1. Go to **Authentication** in app registration
2. Add production URIs:
   - `https://your-production-domain.com/api/auth/callback`
   - `https://your-production-domain.com`

### Rotate Secrets

- Set up secret rotation schedule (every 12 months)
- Use Azure Key Vault for production secrets

### Monitor Sign-ins

1. **View Sign-in Logs**
   - Navigate to **Monitoring** → **Sign-in logs**
   - Filter by application: `PT of the City Web App`
   - Monitor:
     - Failed sign-ins
     - MFA prompts
     - Conditional Access blocks

2. **Set Up Alerts**
   - Create alerts for:
     - Multiple failed sign-ins
     - Unusual locations
     - Legacy auth attempts

## Troubleshooting

### AADSTS50011: Redirect URI mismatch
- Verify redirect URI in app registration matches exactly
- Check for trailing slashes

### AADSTS65001: User consent required
- Grant admin consent for API permissions

### AADSTS700016: Application not found
- Verify `ENTRA_CLIENT_ID` in `.env`
- Check application is not deleted

### MFA not prompting
- Verify Conditional Access policy is **enabled**
- Check user is in scope (not excluded)
- Review policy conditions

## Security Best Practices

1. **Never commit secrets to git**
   - Use `.env` files (excluded in `.gitignore`)
   - Use Azure Key Vault in production

2. **Enable MFA for all users**
   - Critical for internal applications

3. **Block legacy authentication**
   - Prevents password spray attacks

4. **Require device compliance for sensitive roles**
   - Finance, Admin, Compliance roles

5. **Monitor sign-in logs regularly**
   - Set up alerts for anomalies

6. **Rotate secrets every 12 months**
   - Set reminders

7. **Use Managed Identity where possible**
   - For Azure resource access

## Next Steps

- [Configure Power BI Org-Embed](./POWER_BI_SETUP.md)
- [Set up Purview DLP Policies](./PURVIEW_DLP_SETUP.md)
- [Implement PDPL Compliance](./PDPL_COMPLIANCE.md)

## References

- [Microsoft Entra ID Documentation](https://learn.microsoft.com/en-us/azure/active-directory/)
- [Conditional Access Documentation](https://learn.microsoft.com/en-us/azure/active-directory/conditional-access/)
- [OIDC with Entra ID](https://learn.microsoft.com/en-us/azure/active-directory/develop/v2-protocols-oidc)
