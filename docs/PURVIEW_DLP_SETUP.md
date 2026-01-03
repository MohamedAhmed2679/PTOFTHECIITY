# Microsoft Purview DLP Configuration Guide

## Overview

This guide covers setting up **Microsoft Purview Data Loss Prevention (DLP)** policies to protect sensitive HR, Finance, and Power BI data for PT of the City.

**Microsoft Purview DLP** prevents unauthorized sharing of sensitive information across:
- Microsoft 365 apps (Outlook, SharePoint, OneDrive, Teams)
- Endpoint devices (Windows, macOS)
- Power BI reports and datasets

## Prerequisites

- Microsoft 365 E3/E5 or Microsoft Purview DLP licenses
- Global Administrator or Compliance Administrator role
- Sensitivity labels configured (optional but recommended)

## Step 1: Access Microsoft Purview

1. Navigate to [compliance.microsoft.com](https://compliance.microsoft.com)
2. Sign in with admin account
3. Go to **Data loss prevention** → **Policies**

## Step 2: Create DLP Policy for HR Data

### Policy: Protect HR & Employee Data

**Purpose**: Prevent sharing of employee SSNs, salary information, performance reviews

1. **Create Policy**
   - Click **Create policy**
   - Category: **Custom**
   - Name: `PT City - HR Data Protection`
   - Description: `Prevent unauthorized sharing of employee PII and HR documents`
   - Click **Next**

2. **Locations**
   - Select:
     - ✅ **Exchange email**
     - ✅ **SharePoint sites**
     - ✅ **OneDrive accounts**
     - ✅ **Teams chat and channel messages**
   - Scope: **All** (or specific groups: `PT City - HR Staff`)
   - Click **Next**

3. **Define Policy Settings**
   - **Create or customize advanced DLP rules**
   - Click **Next**

4. **Create Rule: Detect SSN & Salary Data**
   - Rule name: `Block SSN & Salary Sharing`
   - Conditions:
     - Content contains:
       - **Sensitive info types**:
         - `U.S. Social Security Number (SSN)`
         - Custom: `Salary` (keyword)
         - Custom: `Compensation` (keyword)
       - **Confidence level**: Medium or High
     - Content is shared:
       - With people outside my organization
       - Or with specific groups (e.g., exclude HR department)
   - Actions:
     - **Restrict access or encrypt content**:
       - Block everyone (for external sharing)
       - Or: Block people outside your organization
     - **User notifications**:
       - Notify users who send/share content
       - Show policy tip: `This content contains sensitive HR information and cannot be shared externally`
     - **Incident reports**:
       - Send alert to: `compliance@ptofthecity.com`
   - User overrides:
     - Allow overrides with business justification (optional)
   - Click **Next**

5. **Test Mode**
   - Start with: **Turn it on in test mode with policy tips**
   - Duration: 1-2 weeks
   - Monitor incidents
   - Click **Next** → **Submit**

## Step 3: Create DLP Policy for Finance Data

### Policy: Protect Financial Documents

1. **Create Policy**
   - Name: `PT City - Finance Data Protection`
   - Description: `Prevent unauthorized sharing of invoices, pay rates, financial reports`

2. **Locations**
   - ✅ Exchange, SharePoint, OneDrive, Teams

3. **Rules**

   **Rule 1: Block Invoice Sharing**
   - Conditions:
     - Content contains:
       - Keywords: `Invoice`, `Vendor`, `Payment`, `AP`
       - File types: `.pdf`, `.xlsx`
       - Metadata: `Department = Finance` (if available)
     - Content is shared externally
   - Actions:
     - Block external sharing
     - Notify user
     - Alert compliance team

   **Rule 2: Protect Pay Rate Data**
   - Conditions:
     - Content contains:
       - Keywords: `Pay Rate`, `Salary`, `Compensation`, `Bill Rate`
     - Content is shared with non-Finance users
   - Actions:
     - Require justification
     - Notify manager
     - Log incident

4. **Test & Enable**

## Step 4: Create DLP Policy for Power BI

### Policy: Protect Power BI Reports

**Purpose**: Prevent unauthorized export or sharing of Power BI reports containing sensitive data

1. **Enable Power BI DLP**
   - In Purview → **Settings** → **Power BI**
   - Enable: **Allow sensitivity labels to be applied to Power BI content**

2. **Create Sensitivity Labels** (prerequisite)
   - Go to **Information protection** → **Labels**
   - Create labels:
     - `Confidential - HR`
     - `Confidential - Finance`
     - `Internal Only`
     - `Public`

3. **Create DLP Policy for Power BI**
   - Name: `PT City - Power BI Data Protection`
   - Locations:
     - ✅ **Power BI workspaces**
   - Scope: Workspace `PT of the City Analytics`

4. **Define Rules**

   **Rule 1: Prevent Export of Confidential Reports**
   - Conditions:
     - Content label: `Confidential - HR` or `Confidential - Finance`
   - Actions:
     - **Restrict activities**:
       - Block: Export to Excel, PDF, PowerPoint
       - Block: Copy visual data
       - Block: Print
     - **Audit only** (start here):
       - Log all access to labeled reports
   - User notifications:
     - Display warning when attempting export

5. **Apply Labels to Reports**
   - In Power BI workspace → Open report
   - Click **Sensitivity** → Apply label: `Confidential - Finance`

## Step 5: Enable Endpoint DLP (Pilot)

**Endpoint DLP** extends protection to devices (copy to USB, print, upload to non-corporate cloud)

### Prerequisites
- Microsoft 365 E5 or Purview DLP for Endpoint add-on
- Windows 10/11 or macOS devices
- Devices managed by Intune or Configuration Manager

### Onboard Devices

1. **Prepare Onboarding Package**
   - Purview → **Settings** → **Device onboarding**
   - Select deployment method:
     - **Group Policy** (Windows)
     - **Intune** (Windows/macOS)
     - **Local script** (testing)
   - Download onboarding package

2. **Deploy via Intune (Recommended)**
   - Intune Portal → **Endpoint security** → **Device configuration**
   - Create profile:
     - Platform: Windows 10 and later
     - Profile type: **Microsoft Defender for Endpoint**
     - Upload onboarding blob
   - Assign to device group: `PT City - Pilot Devices` (Finance team devices)

3. **Verify Onboarding**
   - Purview → **Settings** → **Device onboarding** → **Devices**
   - Check onboarded devices show as **Active**

### Create Endpoint DLP Policy

1. **Create Policy**
   - Name: `PT City - Endpoint Finance Data Protection`
   - Locations:
     - ✅ **Devices** (Endpoint DLP)
   - Scope: Device group `PT City - Pilot Devices`

2. **Rules**

   **Rule: Block Copying Invoices to USB**
   - Conditions:
     - Content contains:
       - Keywords: `Invoice`, `Vendor`, `Payment`
       - File types: `.pdf`, `.xlsx`
   - Actions:
     - **Block activities**:
       - Copy to removable media (USB)
       - Upload to cloud services (non-corporate)
       - Print
     - **Audit and restrict**:
       - Warn user, allow override with justification
   - Notifications:
     - Show toast notification on device

3. **Test & Monitor**
   - Start in **test mode**
   - Have Finance team test copying invoice files to USB
   - Verify block and notification appear
   - Review incidents in Purview

## Step 6: Configure Alerts & Incident Management

### Set Up Alerts

1. **Go to Alerts**
   - Purview → **Alerts** → **Alert policies**

2. **Create Alert Policy**
   - Name: `High Severity DLP Incidents`
   - Description: Alert when critical data is shared externally
   - Conditions:
     - Activity: DLP policy match
     - Severity: High
     - Policy: `PT City - HR Data Protection`, `PT City - Finance Data Protection`
   - Actions:
     - Send email to: `compliance@ptofthecity.com`, `security@ptofthecity.com`
     - Frequency: Immediate

### Review Incidents

1. **DLP Incident Dashboard**
   - Purview → **Data loss prevention** → **Incidents**
   - Review:
     - Policy matches
     - False positives
     - User overrides

2. **Tune Policies**
   - Adjust conditions to reduce false positives
   - Add exceptions for legitimate business needs

## Step 7: User Training & Policy Tips

### Policy Tips

Policy tips are shown to users when they attempt to share sensitive content.

**Example Policy Tip**:
```
⚠️ This content contains sensitive HR information.
Sharing with external recipients is blocked by PT of the City policy.
If you have a legitimate business need, contact compliance@ptofthecity.com.
```

### Configure in DLP Rules

- In rule actions → **User notifications** → **Customize policy tip text**

### User Training

1. **Send Communication**
   - Explain new DLP policies
   - What data is protected
   - How to request exceptions

2. **Training Deck**
   - Create slides/video:
     - Why DLP is important (protect patient & employee data)
     - What triggers policy (SSN, invoices, pay rates)
     - How to handle policy tips (don't try to bypass; request exception if needed)

## Step 8: Compliance & Reporting

### Generate Reports

1. **DLP Reports**
   - Purview → **Reports** → **DLP**
   - View:
     - Policy matches over time
     - Top policy violations
     - Users with most incidents

2. **Export Data**
   - Export incidents to CSV for analysis

### Audit Logs

1. **Search Audit Logs**
   - Purview → **Audit**
   - Search activities:
     - DLP policy matches
     - User overrides
     - Admin policy changes

2. **Retention**
   - Audit logs retained for 90 days (E3) or 1 year (E5)
   - Export critical logs for long-term retention

## Integration with Application

### Read-Only DLP Status in Admin Console

The PT of the City web app admin console displays DLP status (read-only).

**Backend API Endpoint**: `GET /api/admin/dlp-status`

```typescript
// Returns summary of DLP policies (mocked or via Microsoft Graph API)
{
  "policies": [
    {
      "name": "PT City - HR Data Protection",
      "scope": ["Outlook", "SharePoint", "Teams"],
      "enabled": true,
      "incidents_last_30_days": 12
    },
    {
      "name": "PT City - Finance Data Protection",
      "scope": ["Outlook", "OneDrive"],
      "enabled": true,
      "incidents_last_30_days": 5
    },
    {
      "name": "PT City - Power BI Data Protection",
      "scope": ["Power BI"],
      "enabled": true,
      "incidents_last_30_days": 0
    }
  ]
}
```

**Frontend Display** (Admin Console):
- Card showing active DLP policies
- Scope of each policy
- Recent incident count
- Link to Purview portal for details

## Best Practices

1. **Start with Test Mode**
   - Run policies in test mode for 1-2 weeks
   - Monitor false positives
   - Tune conditions before full enforcement

2. **Minimize False Positives**
   - Use high-confidence sensitive info types
   - Add context (e.g., "only when shared externally")
   - Exclude legitimate workflows

3. **User Experience**
   - Policy tips should be clear and actionable
   - Provide exception request process
   - Train users on why policies exist

4. **Endpoint DLP Pilot**
   - Start with small group (Finance team)
   - Gather feedback
   - Expand gradually

5. **Regular Review**
   - Review incidents monthly
   - Adjust policies based on business needs
   - Remove or consolidate unused policies

## Troubleshooting

### Policy not triggering
- Check policy is **enabled** (not in test mode if expecting blocks)
- Verify location scope includes the service (e.g., SharePoint)
- Check user is in scope (not excluded)

### Too many false positives
- Increase confidence level for sensitive info types
- Add exceptions for specific sites/users
- Refine keyword matching

### Endpoint DLP not working
- Verify device is onboarded (check device list)
- Ensure device is running supported OS
- Check device has connectivity to Purview

## Next Steps

- [Implement PDPL Compliance](./PDPL_COMPLIANCE.md)
- [Configure Entra ID Conditional Access](./ENTRA_ID_SETUP.md)
- [Set up Audit Logging](../backend/src/audit/README.md)

## References

- [Microsoft Purview DLP Documentation](https://learn.microsoft.com/en-us/microsoft-365/compliance/dlp-learn-about-dlp)
- [Endpoint DLP](https://learn.microsoft.com/en-us/microsoft-365/compliance/endpoint-dlp-learn-about)
- [DLP for Power BI](https://learn.microsoft.com/en-us/power-bi/enterprise/service-security-dlp-policies-for-power-bi)
