# PDPL Compliance Guide (Egypt Law No. 151/2020)

## Overview

This guide covers compliance requirements for the **Personal Data Protection Law (PDPL)** - **Egypt Law No. 151 of 2020** and its **Executive Regulations (2025)** for PT of the City Web Application.

The PDPL is Egypt's comprehensive data protection law, modeled after GDPR, governing the processing of personal data.

## Key PDPL Requirements

### 1. Legal Basis for Processing

**Article 3**: Personal data can only be processed with one of the following legal bases:
- **Consent** of the data subject
- **Contract** performance
- **Legal obligation**
- **Vital interests** of the data subject
- **Public interest** or official authority
- **Legitimate interests** of the controller

**For PT of the City**:
- **Employee data**: Employment contract + legal obligation (HR records, payroll)
- **Candidate data**: Consent (job application) + legitimate interest (recruitment)
- **Patient data** (if stored): Consent + legal obligation (healthcare records)

### 2. Registration with Data Protection Center

**Article 5**: Data controllers must **register** with the **Data Protection Center** before commencing operations.

**Requirements**:
1. **Application Form** to Data Protection Center
2. **Details Required**:
   - Entity name, address, legal representative
   - Description of personal data processed
   - Purpose of processing
   - Categories of data subjects
   - Data retention periods
   - Security measures implemented
   - Cross-border transfer details (if applicable)
   - DPO contact information

**Application tracked in Admin Console** (see Step 5)

### 3. Data Protection Officer (DPO)

**Article 7**: Organizations processing personal data must appoint a **Data Protection Officer (DPO)**.

**DPO Responsibilities**:
- Monitor PDPL compliance
- Advise on data protection impact assessments
- Cooperate with Data Protection Center
- Act as contact point for data subjects

**For PT of the City**:
- Appoint internal DPO or external consultant
- Register DPO with Data Protection Center
- Track in Admin Console (see Step 5)

### 4. Data Subject Rights

**Chapter 3 (Articles 15-21)**: Data subjects have the following rights:

| Right | Description | Implementation |
|-------|-------------|----------------|
| **Access** (Art. 15) | Request copy of personal data | Admin Console: "Data Subject Request" form |
| **Rectification** (Art. 16) | Correct inaccurate data | User profile editing (ESS) |
| **Erasure** (Art. 17) | Delete data ("right to be forgotten") | Anonymization for ex-employees after retention period |
| **Restriction** (Art. 18) | Temporarily restrict processing | Flag in database |
| **Data Portability** (Art. 19) | Receive data in machine-readable format | Export to JSON/CSV |
| **Objection** (Art. 20) | Object to processing | Manual review process |
| **Automated Decisions** (Art. 21) | Not be subject to automated decisions with legal effect | N/A (no automated decisions in PT City app) |

**Response Time**: **30 days** (can be extended by 60 days if complex)

### 5. Data Breach Notification

**Article 10**: In case of a personal data breach:
1. **Notify Data Protection Center**: Within **72 hours**
2. **Notify affected individuals**: If breach poses high risk

**Breach Definition**:
- Unauthorized access, loss, destruction, alteration of personal data

**PT of the City Implementation**:
- Incident response plan
- Breach clock tracker in Admin Console
- Automated alerts to compliance team
- Templates for breach notification

### 6. Cross-Border Data Transfers

**Article 26**: Personal data can only be transferred outside Egypt if:
- Destination country has **adequate protection** (e.g., EU/EEA under GDPR)
- **Standard contractual clauses** (SCCs) are in place
- **Explicit consent** from data subject
- Or other legal bases (contract performance, legal claims)

**For PT of the City**:
- If using Azure services hosted outside Egypt:
  - Use **Azure Middle East** (UAE) region (closest with adequate protection)
  - Or implement **SCCs** with Microsoft
  - Document cross-border transfers in Admin Console

### 7. Data Retention

**Article 11**: Personal data must not be kept longer than necessary for the purpose.

**PT of the City Retention Policy**:
| Data Type | Retention Period | Legal Basis |
|-----------|------------------|-------------|
| Employee records | 5 years after termination | Labor law |
| Candidate data | 1 year after application | Recruitment purposes |
| Payroll records | 7 years | Tax law |
| Audit logs | 3 years | Compliance |
| Invoices | 7 years | Accounting law |
| Timesheets | 5 years | Labor law |

**Implementation**:
- Automated deletion jobs (see Step 4)
- Retention policy enforcement via database triggers

### 8. Security Measures

**Article 9**: Data controllers must implement appropriate technical and organizational measures.

**PT of the City Measures**:
- **Encryption**:
  - Data at rest: AES-256 (PostgreSQL TDE, Azure Storage encryption)
  - Data in transit: TLS 1.2+
- **Access Control**:
  - Entra ID SSO with MFA
  - Conditional Access policies
  - RBAC with clinic-level scope
- **Audit Logs**:
  - All sensitive operations logged
  - Immutable audit trail
- **Backup & Recovery**:
  - Daily backups with encryption
  - Disaster recovery plan
- **DLP**:
  - Microsoft Purview DLP for M365 and Power BI
- **Penetration Testing**: Annual tests
- **Security Training**: For all staff

## Implementation Steps

### Step 1: Complete PDPL Registration

1. **Prepare Documentation**
   - Organization details
   - Data processing activities inventory
   - Security measures documentation
   - DPO appointment letter

2. **Submit Application**
   - Visit Data Protection Center portal (when available)
   - Submit application form
   - Pay registration fee
   - Await approval (typically 30-60 days)

3. **Track in Admin Console**
   - License number
   - Registration date
   - Renewal date

### Step 2: Appoint and Register DPO

1. **Select DPO**
   - Internal candidate with legal/compliance background
   - Or external DPO service

2. **Document Appointment**
   - Appointment letter
   - Job description
   - Contact details

3. **Register with Data Protection Center**
   - Include in initial registration
   - Or update registration

4. **Add to Admin Console**
   - DPO name, email, phone
   - Registration status

### Step 3: Implement Data Subject Rights Interface

**Admin Console Feature**: Data Subject Requests

1. **Request Form**
   - Type: Access, Rectification, Erasure, etc.
   - Data subject details
   - Verification method (email, ID check)

2. **Workflow**
   - Submit request → Verify identity → Process request → Respond within 30 days

3. **Implementation** (Backend API)

   ```typescript
   // POST /api/compliance/data-subject-requests
   async createDataSubjectRequest(data: {
     type: 'ACCESS' | 'RECTIFICATION' | 'ERASURE' | 'RESTRICTION' | 'PORTABILITY' | 'OBJECTION';
     dataSubjectEmail: string;
     description: string;
   }) {
     // Create request
     // Send verification email
     // Assign to compliance officer
     // Track 30-day deadline
   }
   ```

4. **Response Templates**
   - Access request: Export user data to JSON
   - Erasure request: Anonymize user records (retain only what's legally required)
   - Portability: Export to machine-readable format (JSON/CSV)

### Step 4: Implement Data Retention & Deletion

**Automated Retention Enforcement**

1. **Database Schema**
   - Add `deletedAt` timestamp (soft delete)
   - Add `retentionExpiresAt` calculated field

2. **Scheduled Job** (Daily)
   ```typescript
   // Delete or anonymize expired records
   async enforceRetentionPolicy() {
     const now = new Date();
     
     // Anonymize expired candidate records
     await prisma.candidate.updateMany({
       where: {
         status: 'REJECTED',
         updatedAt: { lte: subYears(now, 1) },
       },
       data: {
         firstName: 'ANONYMIZED',
         lastName: 'ANONYMIZED',
         email: `anonymized-${Date.now()}@anonymized.local`,
         phone: null,
         resumeUrl: null,
       },
     });
     
     // Similar for ex-employees (5 years post-termination)
     // Exclude legally required fields (payroll for 7 years)
   }
   ```

3. **Manual Review**
   - Compliance officer reviews before deletion
   - Exceptions for legal holds (litigation)

### Step 5: Admin Console - PDPL Compliance Dashboard

**Frontend Page**: `/admin` (PDPL section)

**Display**:
1. **Registration Status**
   - License number
   - Registration date
   - Renewal due date
   - Status: Active / Pending / Expired

2. **DPO Registry**
   - Name, email, phone
   - Appointment date
   - Status: Active / Inactive

3. **Breach Notification SLA**
   - Clock: Hours remaining to notify Data Protection Center (72h)
   - Active breaches with countdown
   - Notification status: Pending / Sent / Acknowledged

4. **Data Subject Requests**
   - Pending requests with deadline countdown (30 days)
   - Completed requests count
   - Average response time

5. **Cross-Border Transfers**
   - List of external services (Azure, etc.)
   - Legal mechanism (SCCs, consent, etc.)
   - Data regions

6. **Retention Policy Enforcement**
   - Last run date
   - Records anonymized/deleted (last run)
   - Next scheduled run

**Backend API**:
```typescript
GET /api/admin/pdpl-compliance
{
  "licenseNumber": "PDPL-EG-2025-12345",
  "registrationDate": "2025-01-15",
  "dpoRegistries": [...],
  "breachSlaHours": 72,
  "activeBreaches": [],
  "dataSubjectRequests": {
    "pending": 3,
    "avgResponseTime": "12 days"
  },
  "crossBorderTransfers": [
    {
      "service": "Azure Storage",
      "region": "UAE North",
      "mechanism": "Standard Contractual Clauses"
    }
  ]
}
```

### Step 6: Employee & Candidate Consent

**Consent Management**

1. **Job Application Consent**
   - Checkbox on application form:
     ```
     ☐ I consent to PT of the City processing my personal data
        for recruitment purposes. I understand my data will be
        retained for 1 year and I can withdraw consent at any time.
     ```
   - Store consent timestamp in database

2. **Employee Consent**
   - Included in employment contract
   - Consent for:
     - HR records
     - Payroll processing
     - Performance management
     - Photo/biometric data (if applicable)

3. **Consent Withdrawal**
   - User can withdraw via ESS portal
   - System flags account for deletion/anonymization
   - Compliance officer reviews

### Step 7: Data Protection Impact Assessment (DPIA)

**Article 25**: DPIA required for high-risk processing activities.

**High-Risk Activities**:
- Large-scale processing of sensitive data
- Systematic monitoring
- Automated decision-making with legal effect

**For PT of the City**:
- DPIA for **invoice OCR** (automated processing of financial data)
- DPIA for **performance management** (if implemented with scoring)

**DPIA Template**:
1. **Description** of processing activity
2. **Purpose** and legal basis
3. **Necessity** and proportionality
4. **Risks** to data subjects (unauthorized access, discrimination)
5. **Mitigation measures** (encryption, access controls, audit logs)
6. **DPO opinion**
7. **Data Protection Center consultation** (if residual high risk)

**Store DPIAs** in Admin Console or document repository

### Step 8: Staff Training

**Mandatory Training** for all employees:
- What is PDPL?
- Data subject rights
- How to handle personal data securely
- Reporting data breaches
- Consequences of non-compliance

**Training Records**:
- Track completion in HR system
- Annual refresher training

## Breach Response Procedure

### Incident Detection

**Scenarios**:
- Unauthorized access to database
- Accidental email to wrong recipient
- Lost laptop with unencrypted data
- Ransomware attack

### Response Steps

1. **Contain Breach** (Immediate)
   - Isolate affected systems
   - Revoke compromised credentials
   - Block further unauthorized access

2. **Assess Impact** (Within 24 hours)
   - Number of records affected
   - Type of data (names, SSNs, financial data)
   - Risk to individuals (identity theft, discrimination)

3. **Notify Data Protection Center** (Within 72 hours)
   - Via official channel (email, portal)
   - Include:
     - Nature of breach
     - Categories and number of affected individuals
     - Likely consequences
     - Measures taken to mitigate
     - Contact details of DPO

4. **Notify Affected Individuals** (If high risk)
   - Clear, plain language
   - Describe breach and risks
   - Advise on protective measures (password change, credit monitoring)

5. **Document Breach** (Audit trail)
   - Incident log in Admin Console
   - Root cause analysis
   - Corrective actions
   - Lessons learned

6. **Report to Management**
   - Executive summary
   - Financial/reputational impact
   - Recommendations

## Penalties for Non-Compliance

**Article 37**: Penalties for violations:
- **Fines**: Up to EGP 3,000,000 (~$100,000 USD)
- **Imprisonment**: Up to 3 years (severe violations)
- **Administrative fines**: EGP 10,000 - 100,000 per violation

**Enforcement**: Data Protection Center

## Checklist

- [ ] Register with Data Protection Center
- [ ] Appoint and register DPO
- [ ] Implement data subject rights interface
- [ ] Configure automated retention enforcement
- [ ] Set up breach notification procedure
- [ ] Obtain employee and candidate consent
- [ ] Conduct DPIAs for high-risk activities
- [ ] Train staff on PDPL requirements
- [ ] Document cross-border transfers
- [ ] Implement PDPL dashboard in Admin Console

## Resources

- **Law Text**: [PDPL Law No. 151/2020](http://www.sis.gov.eg/Story/158571)
- **Data Protection Center**: [Website](https://dpc.gov.eg) (when available)
- **Executive Regulations**: Official Gazette 2025
- **Guidance Documents**: Data Protection Center publications

## Support

For PDPL compliance questions:
- **DPO**: dpo@ptofthecity.com
- **Legal Counsel**: legal@ptofthecity.com
- **Compliance Team**: compliance@ptofthecity.com

---

**Last Updated**: January 2025
**Next Review**: July 2025 (or upon regulatory update)
