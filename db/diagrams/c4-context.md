```mermaid
C4Context
    title C4 Context — ReconX Enterprise Trade Reconciliation Platform

    Person(traderUser, "Trader", "Books and amends trades; investigates breaks.")
    Person(reconAnalyst, "Recon Analyst", "Resolves daily reconciliation breaks.")
    Person(opsAdmin, "Ops Admin", "Manages users, audits activity.")
    Person(complianceUser, "Compliance Officer", "Reads audit logs and reports.")

    System(reconx, "ReconX", "Trade reconciliation platform")

    System_Ext(internalOMS, "Internal OMS", "Trade source")
    System_Ext(counterpartySFTP, "Counterparty SFTP", "CSV trade files")
    System_Ext(bloombergPricing, "Bloomberg", "Market data")
    System_Ext(emailGateway, "Email Gateway", "Notifications")
    System_Ext(ssoIdP, "Corporate SSO", "OIDC authentication")
    System_Ext(grafana, "Grafana", "Monitoring")

    Rel(traderUser, reconx, "Books trades", "HTTPS")
    Rel(reconAnalyst, reconx, "Resolves breaks", "HTTPS")
    Rel(opsAdmin, reconx, "Manages users", "HTTPS")
    Rel(complianceUser, reconx, "Views audit logs", "HTTPS")

    Rel(internalOMS, reconx, "Streams trades", "Kafka")
    Rel(counterpartySFTP, reconx, "Uploads CSV files", "SFTP")
    Rel(reconx, bloombergPricing, "Gets prices", "REST")
    Rel(reconx, emailGateway, "Sends emails", "SMTP")
    Rel(reconx, ssoIdP, "Authenticates users", "OIDC")
    Rel(grafana, reconx, "Reads metrics", "HTTPS")
```