# APEX-18: Security, Privacy & Compliance Architecture

**Classification:** Canonical Source of Truth — Security & Compliance  
**Target Audience:** Security Engineers, Architects, Legal & Compliance Teams, Engineering Leadership  
**Scope:** Complete security architecture — threat model, data protection, privacy regulations, compliance framework, incident response  
**Prerequisites:** APEX-01 through APEX-17

---

## Executive Summary

AdoreU handles the most sensitive data in a hospitality business: guest identities, personal preferences, health information, financial records, and the complete relationship history between businesses and the people they serve. A security failure is not just a technical incident — it is a betrayal of trust that can destroy businesses and harm individuals.

Security and privacy are not features in AdoreU. They are foundational architectural properties that every other capability is built on. This document defines the complete security and privacy architecture that must be maintained as AdoreU grows.

---

## Chapter 1: Security Philosophy

### Security as a Trust Obligation

Every guest who walks into a salon and provides their name, phone number, health conditions, and personal history is trusting both the business and the software the business uses to protect that information. This trust is not implicit consent to use their data in any way we want — it is a specific obligation to use their data only for the purpose they provided it: to receive better service.

AdoreU's security architecture is built on this principle. We are stewards of data, not owners of it. Every security decision must be evaluated through the question: "Does this protect the trust guests and businesses have placed in us?"

### Zero Trust Architecture

AdoreU operates on a zero-trust security model: no entity (user, service, network) is trusted by default. Every request is verified, every access is authorized, every action is logged.

The four pillars of zero trust in AdoreU:
1. **Verify explicitly:** Always authenticate and authorize based on all available data points (identity, location, device, behavior)
2. **Use least privilege:** Users and services receive only the minimum access required for their role
3. **Assume breach:** Design systems assuming a breach will occur. Contain blast radius. Detect quickly. Recover gracefully.
4. **Inspect everything:** All traffic is inspected, all access is logged, no implicit trust

---

## Chapter 2: Authentication & Authorization

### Authentication Architecture

**Multi-Factor Authentication (MFA):**
- Required for all owner and manager accounts
- Optional (strongly recommended) for other roles
- Supported methods: TOTP authenticator app, SMS OTP, hardware security keys (FIDO2)
- Backup codes provided at enrollment (one-time, single-use)

**Session Management:**
- Session tokens: JWT with short expiry (15 minutes) + rotating refresh tokens (7 days)
- Session invalidation: Logout invalidates all tokens immediately
- Concurrent session limits: Configurable per workspace (default: 5 concurrent sessions per user)
- Suspicious session detection: New device, new geography triggers additional verification

**SSO Integration:**
- SAML 2.0 for enterprise SSO (Google Workspace, Okta, Azure AD)
- OIDC for standard OAuth-based SSO
- Just-In-Time (JIT) provisioning: New users auto-created from SSO assertions

**Password Policy:**
- Minimum 12 characters
- No complexity requirements (research shows complexity requirements reduce security)
- Breach detection: Passwords checked against Have I Been Pwned database
- No forced rotation (research shows periodic forced rotation reduces security)
- Passwordless option: Magic link via email

### Authorization Architecture

**Role-Based Access Control (RBAC):**  
Roles defined in APEX-16 (Chapter 3). Every API request is validated against the requesting user's role and the specific resource being accessed.

**Attribute-Based Access Control (ABAC) for fine-grained permissions:**  
Some access decisions require context beyond role: "A manager can approve discounts up to 25% at their own location, but not at other locations." This is expressed as ABAC policy.

**Permission Caching:**  
Permissions are cached per session for performance, but invalidated immediately on role change. Cache invalidation is event-driven (role change event → immediate cache flush).

---

## Chapter 3: Data Protection

### Encryption Architecture

**Encryption in transit:**
- TLS 1.3 minimum for all connections
- Certificate pinning for mobile applications
- HSTS enforced (max-age 1 year, includeSubDomains)
- No deprecated cipher suites

**Encryption at rest:**
- AES-256 encryption for all stored data
- Database-level encryption (PostgreSQL pgcrypto, managed key service)
- File storage encryption (S3-SSE-KMS or equivalent)
- Backup encryption (encrypted at same level as primary data)

**Field-level encryption for sensitive data:**  
Beyond database encryption, specific high-sensitivity fields are encrypted at the application layer:
- Guest date of birth
- Medical/health notes
- Payment card tokens (not the card numbers — those never touch AdoreU's servers)
- Staff personal identification data

**Key Management:**
- Keys managed via cloud KMS (AWS KMS or GCP Cloud KMS)
- Key rotation: automatic rotation on 90-day schedule
- Key access: audited, requires approval for any direct key access
- Keys never stored in application code, environment variables, or version control

### Data Classification

| Classification | Examples | Protection Level |
|---------------|---------|-----------------|
| Public | Business name, service menu | Standard |
| Internal | Business metrics, staff names | Access controlled |
| Confidential | Guest profiles, invoices | Encrypted, audit logged |
| Restricted | Medical notes, payment tokens, credentials | Field-level encrypted, strict access |

---

## Chapter 4: Multi-Tenancy Security

### Tenant Isolation

AdoreU is a multi-tenant SaaS platform. The most critical security requirement is complete data isolation between workspaces. No workspace should ever be able to access another workspace's data.

**Isolation mechanisms:**
- Every database query includes `workspace_id` in the WHERE clause (enforced at ORM layer, not application layer)
- Row-level security in PostgreSQL (workspace_id predicate on all tables)
- Separate encryption keys per workspace
- Network-level isolation for enterprise tiers

**Cross-workspace contamination prevention:**
- Automated test suite: 100+ tests verifying no cross-workspace data leakage
- Penetration testing: Annual third-party testing specifically targeting tenant isolation
- Bug bounty programme: Rewards for discovered tenant isolation bugs are tripled vs. standard

---

## Chapter 5: Privacy Architecture

### Data Minimisation

AdoreU collects only the data necessary for the stated purpose. For every data field collected:
- What is the purpose?
- Who can access it?
- How long is it retained?
- Can the user request deletion?

Fields without clear answers to all four questions are not collected.

### Privacy by Design (PbD)

Privacy is built into the system architecture, not added as a compliance layer:

1. **Proactive, not reactive:** Privacy controls are active by default
2. **Privacy as the default:** If a user does not actively change a setting, their data is protected at the highest level
3. **Privacy embedded:** Privacy functionality is not a separate module — it is embedded throughout
4. **Full functionality:** Privacy protection does not require sacrificing functionality
5. **End-to-end security:** Data is protected throughout its entire lifecycle
6. **Visibility and transparency:** Users can see and understand what data is held about them
7. **Respect for user privacy:** User interests take precedence when in doubt

### Privacy Rights Implementation

**Right to Access:** Any guest or staff member can request a complete export of all data held about them. Export generated as a structured JSON file and delivered via secure download link within 30 days (required), typically within 24 hours (target).

**Right to Deletion:** Any guest or staff member can request deletion of all personal data. Deletion is complete subject to legal retention requirements (financial records: 7 years; safety-critical information: defined by regulation).

**Right to Portability:** Guest data exported in machine-readable format (JSON/CSV) suitable for import to other systems.

**Right to Correction:** Any inaccurate personal data can be corrected via self-service or by contacting the business.

**Right to Object:** Guests can object to specific data processing activities (e.g., marketing communications).

---

## Chapter 6: Compliance Framework

### Regulation Compliance Matrix

| Regulation | Jurisdiction | Key Requirements | AdoreU Status |
|-----------|-------------|-----------------|---------------|
| GDPR | EU/EEA | Lawful basis, rights, DPA | Compliant |
| UK GDPR | United Kingdom | Post-Brexit GDPR equivalent | Compliant |
| PDPA | Singapore | Personal data protection | Compliant |
| Privacy Act | Australia | Australian Privacy Principles | Compliant |
| PDPB | India | India data protection | In progress |
| CCPA/CPRA | California, USA | Consumer privacy rights | Compliant |
| PCI DSS | Global | Payment card security | Level 4 (partners Stripe) |

### PCI DSS Compliance

AdoreU maintains PCI DSS compliance through a combination of direct controls and scope reduction:

**Scope reduction strategy:** AdoreU never touches raw payment card numbers. Card processing is delegated to PCI-certified payment processors (Stripe, Square). AdoreU only stores:
- Tokenized card references (safe to store)
- Last 4 digits of card number (safe to display)
- Payment confirmation data

This reduces AdoreU's PCI scope significantly. AdoreU's PCI responsibilities are primarily in scope for SAQ-A (minimal scope).

### Data Processing Agreements (DPA)

AdoreU acts as a **data processor** on behalf of its business customers (data controllers). This means:
- Businesses instruct AdoreU on how to use guest data
- AdoreU processes that data only as instructed
- AdoreU's DPA is part of the Terms of Service
- Standard contractual clauses (SCCs) available for GDPR cross-border transfers

---

## Chapter 7: Infrastructure Security

### Cloud Security Architecture

**Infrastructure:** AWS primary, with geographic distribution for compliance (data residency in AU, EU, SG, IN as required by regulation).

**Network architecture:**
- Production systems in private subnets (no public internet access)
- API gateway and CDN in public subnet
- All internal communication over private network
- Web Application Firewall (WAF) on all public endpoints

**Infrastructure as Code:**
- All infrastructure defined in Terraform
- No manual infrastructure changes in production
- Change management: all infrastructure changes via pull request + approval
- Infrastructure drift detection: continuous monitoring

**Vulnerability Management:**
- Dependency scanning: daily automated scans, automated PRs for security updates
- Container scanning: every image scanned before deployment
- Static analysis: SAST on every pull request
- Penetration testing: annual third-party, quarterly internal

---

## Chapter 8: Audit Logging

### What is Logged

Every significant action in AdoreU is logged for security, compliance, and operational purposes:

**Authentication events:** Login, logout, MFA, failed attempts, new device, new location.

**Data access events:** Who accessed what data and when. Especially logged: guest profile views, invoice access, health notes access.

**Data modification events:** Who changed what, from what to what, when. All modifications include the before and after value.

**Financial events:** All financial transactions, discount applications, refund approvals.

**AI actions:** All AI-initiated or AI-assisted actions, with the model version, confidence, and human decision (approve/modify/dismiss).

**Configuration changes:** All settings changes with before/after values.

### Log Immutability

Audit logs are immutable — they cannot be modified or deleted by anyone, including engineers. This is enforced by:
- Write-once storage (S3 Object Lock or equivalent)
- Hash chain: each log entry includes hash of the previous entry
- Regular integrity verification

### Log Retention

| Log Type | Retention Period |
|---------|-----------------|
| Authentication logs | 2 years |
| Data access logs | 1 year |
| Financial event logs | 7 years |
| AI action logs | 2 years |
| System error logs | 90 days |

---

## Chapter 9: Incident Response

### Incident Classification

**P1 — Critical:** Data breach, system unavailable, security compromise.  
Response time: 15 minutes. Escalation: Immediate to CEO, CTO, Legal.

**P2 — High:** Partial system unavailability, suspected breach, significant data access anomaly.  
Response time: 1 hour. Escalation: Engineering lead, Product lead.

**P3 — Medium:** Feature unavailability, elevated error rates, security advisory.  
Response time: 4 hours. Normal escalation paths.

### Breach Notification

In the event of a confirmed data breach:
- **Internal:** Immediate notification to leadership team
- **Regulators:** Within 72 hours of confirmed breach (GDPR requirement; similar for other jurisdictions)
- **Affected businesses:** Within 72 hours of confirmed breach
- **Affected individuals:** As required by applicable regulation, as quickly as reasonably possible

---

## Security & Privacy Deliverables

✅ Zero trust security architecture (4 pillars)  
✅ Authentication (MFA, session management, SSO, passwordless)  
✅ RBAC + ABAC authorization architecture  
✅ Encryption architecture (transit, rest, field-level, key management)  
✅ Data classification (4 levels)  
✅ Multi-tenancy isolation (ORM enforcement, row-level security, encryption keys)  
✅ Privacy by Design (7 principles implemented)  
✅ Privacy rights implementation (Access, Deletion, Portability, Correction, Object)  
✅ Compliance matrix (8 regulations)  
✅ PCI DSS scope reduction strategy  
✅ Data Processing Agreement architecture  
✅ Cloud security architecture (VPC, WAF, IaC, vulnerability management)  
✅ Immutable audit logging (5 log categories, hash chain)  
✅ Incident response (3 severity levels, breach notification timelines)  

---

*This document is the security and privacy foundation of AdoreU. Every engineering decision that touches data storage, access control, or user privacy must be evaluated against the architecture defined here.*
