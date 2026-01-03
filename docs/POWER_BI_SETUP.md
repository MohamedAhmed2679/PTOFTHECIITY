# Power BI Organization Embed Configuration

## Overview

This guide covers setting up **Power BI Organization Embed** (Org-embed) with **Row-Level Security (RLS)** for PT of the City Web Application.

**Org-embed** is used for **internal users** who already have Entra ID accounts. No embed token generation is required; users authenticate directly via Entra ID, and RLS is applied based on their identity.

## Prerequisites

- Power BI Premium capacity or Power BI Premium Per User (PPU) licenses
- Power BI Pro or Premium licenses for developers
- Microsoft Entra ID integration
- Power BI workspace in Premium capacity

## Architecture: Org-Embed vs App-Owns-Data

| Feature | Organization Embed (Our Choice) | App-Owns-Data |
|---------|--------------------------------|---------------|
| **User Auth** | Entra ID (user signs in) | Service Principal (app signs in) |
| **Licensing** | Per-user (Pro/Premium/PPU) | Premium capacity only |
| **Use Case** | **Internal users** | External users |
| **RLS** | Based on user identity | Based on app-generated token |
| **Token Mgmt** | No embed token needed | Backend generates embed tokens |

✅ **We use Org-Embed** because PT of the City app is **internal only**.

## Step 1: Create Power BI Workspace

1. **Create Workspace**
   - Go to [app.powerbi.com](https://app.powerbi.com)
   - Click **Workspaces** → **Create workspace**
   - Name: `PT of the City Analytics`
   - Description: `Executive dashboards and operational analytics`

2. **Assign to Premium Capacity**
   - In workspace settings → **Premium**
   - Select: **Premium capacity** or **Premium per user**
   - Save

3. **Note Workspace ID**
   - In workspace → **Settings** → **Advanced**
   - Copy **Workspace ID** (GUID)
   - Save in `.env`:
     ```
     POWERBI_WORKSPACE_ID=<workspace-id>
     ```

## Step 2: Create Power BI Report

### Sample Dataset (for testing)

1. **Create CSV File: `ptcity_sample_data.csv`**
   ```csv
   Clinic,Month,Utilization,Revenue,Expenses,Margin,ClinicManager
   Midtown,2025-01,0.87,125000,85000,40000,john.doe@ptofthecity.com
   Downtown,2025-01,0.82,110000,75000,35000,jane.smith@ptofthecity.com
   Brooklyn,2025-01,0.90,135000,90000,45000,bob.johnson@ptofthecity.com
   Midtown,2025-02,0.89,130000,87000,43000,john.doe@ptofthecity.com
   Downtown,2025-02,0.85,115000,78000,37000,jane.smith@ptofthecity.com
   Brooklyn,2025-02,0.92,140000,93000,47000,bob.johnson@ptofthecity.com
   ```

2. **Upload to Power BI**
   - In workspace → **New** → **Semantic model**
   - Upload CSV file
   - Name: `PT City Operations`

3. **Create Report**
   - From dataset → **Create report**
   - Add visuals:
     - **Card**: Average Utilization
     - **Card**: Total Revenue
     - **Line chart**: Revenue & Expenses over time
     - **Bar chart**: Margin by Clinic
     - **Table**: Detailed data
   - Name report: `PT City Executive Overview`
   - **Publish**

4. **Note Report ID**
   - In report → **File** → **Embed report** → **Website or portal**
   - Copy **Report ID** (GUID from URL)
   - Save in `.env`:
     ```
     POWERBI_REPORT_ID=<report-id>
     ```

## Step 3: Implement Row-Level Security (RLS)

RLS ensures users only see data for their authorized clinics.

### Define RLS Roles

1. **Open Dataset**
   - Go to workspace → **PT City Operations** dataset → **More options** → **Edit in Power BI Desktop**

2. **Create Role: Clinic Manager**
   - In Power BI Desktop → **Modeling** tab → **Manage roles**
   - Click **Create**
   - Role name: `ClinicManager`
   - Table: `ptcity_sample_data`
   - Filter: `[ClinicManager] = USERPRINCIPALNAME()`
     - This filters rows where `ClinicManager` column equals the logged-in user's UPN
   - Save role

3. **Create Role: Admin (See All)**
   - Create another role: `Admin`
   - No filters (admins see all data)
   - Save

4. **Test Roles Locally**
   - In Power BI Desktop → **Modeling** → **View as**
   - Select role: `ClinicManager`
   - Enter test user: `john.doe@ptofthecity.com`
   - Verify only Midtown clinic data shows

5. **Publish Updated Dataset**
   - **File** → **Publish** → Select workspace
   - Overwrites existing dataset with RLS roles

### Assign Users to RLS Roles

1. **In Power BI Service**
   - Go to workspace → Dataset → **More options** → **Security**

2. **Assign Clinic Managers**
   - Role: `ClinicManager`
   - Add members:
     - `john.doe@ptofthecity.com`
     - `jane.smith@ptofthecity.com`
     - `bob.johnson@ptofthecity.com`
   - Or add security group: `PT City - Clinic Managers`

3. **Assign Admins**
   - Role: `Admin`
   - Add members:
     - Security group: `PT City - Admins`
     - Security group: `PT City - Finance Analysts`

4. **Test RLS**
   - Open report as a clinic manager user
   - Verify they only see their clinic's data

## Step 4: Configure Workspace Access

1. **Add Application Service Principal (for programmatic access)**
   - Go to **Workspace settings** → **Access**
   - Click **Add**
   - Add: Your app registration from Entra ID
   - Role: **Member** (or **Admin** if app needs to create reports)

2. **Add User Groups**
   - Add security groups:
     - `PT City - Admins` → **Admin**
     - `PT City - Finance Analysts` → **Member**
     - `PT City - Clinic Managers` → **Viewer**

## Step 5: Embed Report in Web Application

### Frontend Integration (React/Next.js)

Since we're using **Org-embed**, users authenticate via Entra ID. The Power BI service handles token generation.

**Option A: Use powerbi-client-react (Recommended)**

1. **Install Package**
   ```bash
   npm install powerbi-client-react powerbi-client
   ```

2. **Component: `PowerBIEmbed.tsx`**
   ```typescript
   import { PowerBIEmbed } from 'powerbi-client-react';
   import { models } from 'powerbi-client';

   export function PowerBIReport() {
     const embedConfig = {
       type: 'report',
       id: process.env.NEXT_PUBLIC_POWERBI_REPORT_ID,
       embedUrl: `https://app.powerbi.com/reportEmbed?reportId=${process.env.NEXT_PUBLIC_POWERBI_REPORT_ID}&groupId=${process.env.NEXT_PUBLIC_POWERBI_WORKSPACE_ID}`,
       accessToken: undefined, // Not needed for Org-embed
       tokenType: models.TokenType.Aad, // Use AAD token
       settings: {
         panes: {
           filters: {
             expanded: false,
             visible: true
           }
         },
         background: models.BackgroundType.Transparent,
       }
     };

     return (
       <PowerBIEmbed
         embedConfig={embedConfig}
         cssClassName="powerbi-report-container"
       />
     );
   }
   ```

**Option B: Use iframe (Simple)**

```tsx
export function PowerBIReport() {
  const reportUrl = `https://app.powerbi.com/reportEmbed?reportId=${process.env.NEXT_PUBLIC_POWERBI_REPORT_ID}&groupId=${process.env.NEXT_PUBLIC_POWERBI_WORKSPACE_ID}&autoAuth=true&ctid=${process.env.NEXT_PUBLIC_ENTRA_TENANT_ID}`;
  
  return (
    <iframe
      src={reportUrl}
      width="100%"
      height="600"
      frameBorder="0"
      allowFullScreen
    />
  );
}
```

### Environment Variables

Add to `.env`:
```env
NEXT_PUBLIC_POWERBI_WORKSPACE_ID=<workspace-guid>
NEXT_PUBLIC_POWERBI_REPORT_ID=<report-guid>
NEXT_PUBLIC_ENTRA_TENANT_ID=<tenant-guid>
```

## Step 6: Production Deployment

### Enable Service Principal for APIs (if needed)

If your backend needs to call Power BI APIs (e.g., to refresh datasets):

1. **Enable Service Principal in Tenant**
   - Power BI Admin Portal → **Tenant settings**
   - **Developer settings** → **Allow service principals to use Power BI APIs**
   - Enable for: **Specific security groups**
   - Add: `PT City App Service Principals`

2. **Grant Permissions**
   - Workspace → **Access**
   - Add your app registration
   - Role: **Admin** (if refreshing datasets) or **Member** (if only reading)

### Set Up Data Refresh

1. **Configure Gateway** (if connecting to on-premises data)
   - Install Power BI Gateway
   - Configure data source credentials

2. **Schedule Refresh**
   - Dataset → **Settings** → **Scheduled refresh**
   - Configure:
     - Frequency: Daily, hourly, etc.
     - Time zone
   - Or use **incremental refresh** for large datasets

3. **Monitor Refresh**
   - Dataset → **Refresh history**
   - Set up alerts for failures

## Step 7: Testing

1. **Test as Different Users**
   - Sign in as `john.doe@ptofthecity.com` → Should see only Midtown data
   - Sign in as admin → Should see all clinics

2. **Verify RLS Enforcement**
   - Attempt to modify URL parameters → RLS should still apply
   - Check browser console for errors

3. **Performance Testing**
   - Load report with multiple visuals
   - Ensure acceptable load time (<5 seconds)

## Best Practices

1. **Optimize Dataset**
   - Use DirectQuery or Composite models for large datasets
   - Minimize calculated columns; use measures instead
   - Enable incremental refresh for historical data

2. **RLS Design**
   - Test RLS thoroughly before production
   - Use security groups for role membership (easier management)
   - Document RLS logic in data model

3. **Licensing**
   - Org-embed requires Power BI Pro/Premium/PPU for all viewers
   - Premium capacity recommended for >100 users

4. **Monitoring**
   - Enable Power BI usage metrics
   - Monitor report performance via Power BI Admin Portal
   - Set up alerts for long-running queries

5. **Security**
   - Always use HTTPS for embed URLs
   - Validate user permissions in application before showing embed
   - Don't expose workspace/report IDs in client-side code (use backend proxy if needed)

## Troubleshooting

### Embed not loading: "Unauthorized"
- Verify user is assigned to workspace
- Check RLS role assignment
- Ensure workspace is in Premium capacity

### RLS not filtering correctly
- Verify `USERPRINCIPALNAME()` matches user's UPN in Entra ID
- Test role in Power BI Desktop before publishing
- Check dataset refresh status

### Report loads but shows blank
- Verify report ID and workspace ID are correct
- Check if user has permissions to view report
- Inspect browser console for errors

## Next Steps

- [Configure Purview DLP for Power BI](./PURVIEW_DLP_SETUP.md)
- [Connect to Application Database](../backend/prisma/README.md)
- [Set up Real-Time Datasets](./POWERBI_REALTIME.md)

## References

- [Power BI Embedded Documentation](https://learn.microsoft.com/en-us/power-bi/developer/embedded/)
- [Row-Level Security (RLS)](https://learn.microsoft.com/en-us/power-bi/enterprise/service-admin-rls)
- [Organization Embed](https://learn.microsoft.com/en-us/power-bi/developer/embedded/embed-organization-app)
- [powerbi-client-react](https://github.com/microsoft/powerbi-client-react)
