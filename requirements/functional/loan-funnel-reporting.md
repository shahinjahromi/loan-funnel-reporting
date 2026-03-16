# Functional Requirements: Loan Funnel Reporting

## 1. Data Ingestion
- The solution must ingest raw data files exported in CSV format from a SharePoint folder accessible to the system.
- All ingested files must be stored in a Microsoft Fabric Data Lake.
- The system must track which data files have been ingested to prevent duplicate records during future ingestion attempts.

## 2. Data Structure & Accessibility
- The data structure in the MS Fabric Data Lake must support end-user connections for custom reporting and analytics.
- End-users must be able to connect to the Data Lake and use Copilot or PowerBI to:
  - Create custom reports
  - Gain analytical insights into loan funnel performance metrics
  - Access application-specific details via Copilot prompts or prebuilt PowerBI dashboard queries

## 3. Duplicate Prevention
- The solution must ensure that events already ingested are not duplicated in subsequent ingestion attempts.

---

_Initial requirements for Loan Funnel Reporting solution. Update as needed for additional features or changes._
