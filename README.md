<div align="center">

# Alaga: A Smart Diaper and Vital Signs Monitoring System Utilizing One-Class SVM Algorithm with Mobile Integration for Infant, Patient Comfort and Caregiver Efficiency

### IoT-Enabled Patient Monitoring and Care Coordination System

A thesis project integrating ESP32 sensor devices, AI-assisted anomaly detection, and web and mobile applications for patient monitoring and care-team workflows.

</div>

## Project Overview

ALAGA is a connected patient monitoring system designed to bring sensor telemetry and care coordination into one platform. ESP32 devices collect vital-sign and moisture readings and send them to a Node.js/Express API. The backend validates device data, stores readings in PostgreSQL, evaluates clinical rules and Python-based anomaly inference, and makes patient, device, and alert information available to authorized users through React web and Flutter mobile clients.

The repository brings together the device firmware, backend API, PostgreSQL schema assets, AI inference code and model artifacts, and both client applications. The system is intended to support infant and patient comfort monitoring and improve caregiver access to readings and care workflows. This README documents the checked-in implementation; it does not claim clinical validation or regulatory certification.

## Project Objectives

- Integrate sensor devices with a centralized patient monitoring API.
- Present patient readings, device status, alerts, schedules, and care workflows through web and mobile interfaces.
- Combine patient-specific baselines and clinical rules with AI-based anomaly analysis as decision-support information.
- Support role-based workflows for caregivers, parents/guardians, medical staff, facility administrators, and system administrators.
- Keep device, patient, assignment, alert, and audit information in a shared PostgreSQL-backed system.

## Key Features

### Sensor Devices

- Separate ESP32 firmware for vital signs and smart-diaper moisture sensing.
- Sensor sampling and conversion for heart rate, SpO2, temperature, moisture percentage, and device/battery telemetry where supported by the selected firmware.
- Wi-Fi provisioning, local setup/diagnostic interfaces, and configurable device settings.

### Backend and Care Workflows

- Device registration, token-based device authentication, patient pairing, and assignment workflows.
- Patient records, care teams, caregiver invitations, schedules, care logs, and baseline management.
- Clinical and system alert review, acknowledgement, flagging, audit, and synchronization.
- Role-based caregiver, facility, and system-administration routes.

### AI-Assisted Anomaly Detection

- Patient-specific baselines and clinical rules evaluated with sensor readings.
- Python inference using a persisted One-Class SVM model and scaler.
- Alert merging and status results exposed to the care applications as decision support.

### Web Application

- Patient, device, and care-team management dashboards.
- Clinical alerts, AI insights, reports, schedules, device diagnostics, and firmware workflows.
- Facility administration, system administration, access controls, audit, and compliance screens.

### Mobile Application

- Authenticated session and profile workflows, patient and device management, and dashboards.
- Alerts, schedules, reports, AI insights, care coordination, and notification services.
- Secure local session storage and API access through a shared mobile API service.

## Contents

- [Project Overview](#project-overview)
- [Project Objectives](#project-objectives)
- [Key Features](#key-features)
- [System Architecture](#system-architecture)
- [Technology Stack](#technology-stack)
- [Repository Structure](#repository-structure)
- [End-to-End Data Flow](#end-to-end-data-flow)
- [Backend and API](#backend-and-api)
- [AI and Anomaly Detection](#ai-and-anomaly-detection)
- [Database](#database)
- [Sensor Devices](#sensor-devices)
- [Web Application](#web-application)
- [Mobile Application](#mobile-application)
- [Installation and Setup](#installation-and-setup)
- [Environment Configuration](#environment-configuration)
- [Security and Privacy](#security-and-privacy)
- [Operations and Troubleshooting](#operations-and-troubleshooting)
- [Known Integration Details](#known-integration-details)
- [Project Limitations](#project-limitations)
- [Project Information and Credits](#project-information-and-credits)
- [Ownership, Rights, and Legal Notice](#ownership-rights-and-legal-notice)

## System Architecture

| Layer | Main location | Responsibility |
|---|---|---|
| Sensor firmware | `device-code/` | Read vital signs, moisture, and device health; connect to Wi-Fi; send telemetry; expose local setup/diagnostic interfaces. |
| HTTP API | `backend/` | Authenticate users and registered devices, enforce role/access checks, manage care workflows, persist telemetry and alerts, and serve web/mobile clients. |
| Data store | PostgreSQL, configured through `backend/db.js` | Store accounts, patients, assignments, devices, readings, baselines, alerts, schedules, audit events, and related application data. |
| Clinical rules | `backend/services/ruleAnomalyEngine.js` | Evaluate configured/baseline ranges and combine rule results with AI results. |
| AI inference | `backend/alaga_predict.py` and `alaga-oc-svm-main/alaga-oc-svm-main/inference_service/` | Prepare feature values and evaluate readings using Python logic and a persisted One-Class SVM/scaler model. |
| Web client | `web-app/` | Role-aware desktop/browser interface for patient, device, alert, reporting, care, and administrative workflows. |
| Mobile client | `mobile-app/` | Flutter application for sign-in/session handling, dashboards, patients, devices, alerts, schedules, reports, and related care tasks. |

### Component Diagram

```mermaid
flowchart LR
    VS[ESP32 vital-sign sensor]
    MS[ESP32 moisture sensor]
    API[Express API]
    DB[(PostgreSQL)]
    RULES[Clinical rules and baselines]
    AI[Python inference / One-Class SVM]
    WEB[React web app]
    MOBILE[Flutter mobile app]

    VS -->|telemetry| API
    MS -->|telemetry| API
    API <--> DB
    API --> RULES
    API --> AI
    RULES --> API
    AI --> API
    WEB <--> API
    MOBILE <--> API
```

## Technology Stack

| Component | Technologies |
|---|---|
| Backend API | Node.js, Express, JavaScript, PostgreSQL (`pg`), JWT, validation and security middleware |
| AI and anomaly processing | Python, scikit-learn model artifacts, One-Class SVM inference, Node/Python integration |
| Web application | React, TypeScript, Vite, React Router, Recharts, Tailwind CSS and Radix UI components |
| Mobile application | Flutter, Dart, secure storage, local authentication, HTTP, PDF generation |
| Device firmware | ESP32/Arduino C++, Wi-Fi, sensor libraries, Preferences/NVS configuration |
| Data and deployment assets | PostgreSQL SQL schema/migrations, Netlify configuration, environment-based deployment settings |

## Repository Structure

```text
.
├── backend/                         Express API, route modules, middleware, services, migrations
├── database/                        Database-related project assets
├── device-code/                     ESP32 vital-sign and moisture firmware variants
├── alaga-oc-svm-main/
│   └── alaga-oc-svm-main/
│       └── inference_service/        Python inference and its HTTP service/model assets
├── web-app/                          React + TypeScript + Vite client
├── mobile-app/                       Flutter client (Dart)
├── database_schema_neon.sql          Database schema/bootstrap SQL
├── netlify.toml                      Web hosting configuration
├── simulate_sensor.py                Sensor/integration support script
├── test-ai-integration.js            AI integration support script
├── ALAGA_user_manual.md              User-facing operating guide
├── ALAGA_main_source_codes.md         Selected source listing/reference
└── ALAGA_main_source_codes_condensed.md  Condensed source listing/reference
```

Build output, dependency folders, local environment files, and generated artifacts may exist on developer machines but are not application source. Follow `.gitignore`; do not commit credentials, local database dumps containing real patient data, build output, or runtime uploads.

## End-to-End Data Flow

1. A vital-sign or moisture ESP32 samples its sensor inputs, derives telemetry values, and associates them with a configured serial number and device token.
2. The backend sensor route validates the payload, looks up the device and token hash in the device whitelist, and resolves the patient assignment.
3. The API records the reading and associated access/audit information in PostgreSQL. It loads available patient baselines and evaluates clinical rules.
4. The AI service evaluates supported reading fields. The backend merges AI and clinical-rule results and stores/broadcasts generated alert events where applicable.
5. Web and mobile clients make authenticated API requests for patient data, device state, readings, alerts, schedules, and reports. Alert-related UI can refresh or receive synchronization updates through the backend's real-time alert service.
6. An authorized care-team user reviews an alert, records action/resolution notes, acknowledges or flags it, and those actions are persisted for follow-up and audit workflows.

Sensor readings and derived alerts are decision-support information. Care teams remain responsible for interpreting them and following their clinical procedures.

## Backend and API

### Runtime and Entry Point

The API is a Node.js application using Express 5. The main startup and route-registration file is `backend/index.js`; the connection pool is in `backend/db.js`. The backend package scripts are:

```bash
cd backend
npm install
npm start
```

The server listens on `PORT` (default `3000`). It loads environment settings with `dotenv`, configures CORS, request security/rate-limit middleware, and mounts feature routers. Use the backend package manifest and source as the authoritative list of dependencies and scripts.

### Route Groups

The main application mounts route modules under these prefixes:

| Prefix | Source module | Main responsibilities |
|---|---|---|
| `/api/admin` | `routes/adminRoutes.js` | Administrative users, devices, inventory, system configuration, security operations, announcements, audit views, and selected maintenance functions. |
| `/api/facility-admin` | `routes/facilityAdminRoutes.js` | Facility-scoped staff, patient assignment/onboarding, thresholds, diagnostics, and facility workflows. |
| `/api/sysadmin` | `routes/sysAdminRoutes.js` | System-wide user/RBAC controls, audit and security operations, firmware management, backups/maintenance, and global administration. |
| `/api/caregiver` | `routes/caregiverRoutes.js` | Patient and device workflows, pairing, care teams, care logs, baselines, firmware actions, and caregiver-facing lists. |
| `/api/assignments` | `routes/assignmentRoutes.js` | Caregiver invitations, patient access, device linking, permissions, assignments, and activity/team views. |
| `/api/user/profile` | `routes/profileRoutes.js` | Profile, preferences, profile image, and account activity. |
| `/api/schedules` | `routes/schedules.js` | Schedule CRUD and acknowledgement. |
| `/api/archives` | `routes/archiveRoutes.js` | Archived item listing, restoration, and deletion. |
| `/api/alerts` | `routes/alertsRoutes.js` | Clinical/system alerts, event synchronization, acknowledgement, flagging, audit, and schedule alert views. |
| `/api/sensor` | `routes/sensorRoutes.js` | Device telemetry ingestion, latest status/history, diagnostics, AI health, and caregiver flag-as-normal actions. |
| `/api/compliance` | `routes/complianceRoutes.js` | Consent/legal form and acceptance/status workflows. |

Authentication endpoints and additional application routes are also defined directly or mounted elsewhere in `backend/index.js`; inspect that file for the live route map. Access rules are enforced in backend middleware/route handlers. Client-side visibility is not an authorization boundary.

### Telemetry and Alerts

`routes/sensorRoutes.js` validates heart rate, temperature, SpO2, and moisture values; authenticates device traffic with the serial and device token headers; looks up patient baselines; runs prediction/rule processing; and handles patient-facing status/history access. The sensor route uses `X-Device-Serial` and `X-Device-Token` for device authentication.

`services/ruleAnomalyEngine.js` contains baseline helpers and the clinical rule/AI alert merge logic. `services/alertRealtimeService.js` coordinates alert publication and connected-client access refresh. `services/hardwareDiagnosticsService.js` handles hardware diagnostic alert recording. `routes/alertsRoutes.js` exposes clinical and system alert actions, including acknowledgement and notes.

### Authentication and Authorization

`middleware/authMiddleware.js` provides token and authorization support used by route modules. Role and permission checks are used throughout the administrative, facility, caregiver, and system-administration routes. The web client has a matching module registry/default map for UI visibility, but server-side checks remain the authority. Patient/facility scoping and assignment checks should be reviewed in the relevant endpoint whenever a new data-access path is added.

### Other Backend Services

- `services/alagarAIService.js`: invokes the prediction worker and exposes prediction orchestration to backend routes.
- `services/emailService.js`: email-related workflow support.
- `services/systemReportService.js`: system report generation helpers.
- `services/hardwareDiagnosticsService.js`: device diagnostic and hardware alert processing.
- `services/alertRealtimeService.js`: alert synchronization/broadcast support.

## AI and Anomaly Detection

The repository includes both backend-side Python integration and a standalone inference service:

- `backend/alaga_predict.py` dynamically locates and loads the prediction module, accepts JSON input, passes patient baseline information, handles incomplete vital-sign input, and returns a structured result.
- `backend/services/alagarAIService.js` bridges backend requests to prediction processing.
- `backend/services/ruleAnomalyEngine.js` evaluates clinical/baseline conditions and combines results with AI-generated alerts.
- `alaga-oc-svm-main/alaga-oc-svm-main/inference_service/04_predict.py` contains prediction helpers and model inference logic.
- `inference_service/server.js` is a Node HTTP service for prediction requests and a reading endpoint. It can be used independently for integration/demo workflows; the main backend source also uses the Python worker path.
- `inference_service/model/` contains serialized model/scaler artifacts (`ocsvm_model.pkl`, `scaler.pkl`).

The prediction path can consider patient ID/type, heart rate, temperature, oxygen saturation, moisture, and patient baseline data. The inference code reports a status and alert list and may include One-Class SVM result/label/score fields. The API has handling for absent or invalid vital-sign channels so missing vital sensors do not automatically become extreme physiological values; moisture rules can still be evaluated.

Model quality, training provenance, decision thresholds, calibration, and clinical suitability must be assessed independently. Do not interpret an anomaly score as a diagnosis. Replacing a model requires checking feature order, scaling, expected input types, serialization compatibility, and the inference code together.

## Database

The application uses PostgreSQL through the `pg` connection pool configured by `backend/db.js`. Configuration supports a `DATABASE_URL` connection string or discrete `DB_*` settings. The code also includes schema setup/migration utilities and SQL files in `backend/migrations/`, `backend/scripts/`, and `database_schema_neon.sql`.

The code references tables including (not limited to) users, patients, patient access/assignments, device whitelist, sensor readings, patient baselines, anomaly events, alert notifications, schedules, access logs, and device/firmware inventory. Exact columns and constraints should be taken from the current SQL schema and migrations rather than inferred from this list.

`backend/db.js` contains startup compatibility migrations for selected columns. Separate migration scripts may be project- or deployment-specific. Review and run schema changes against the intended database with a backup and a migration plan; do not assume that starting the API applies every migration in the repository.

## Sensor Devices

Firmware is under `device-code/`. It contains two vital-sign versions and two moisture-sensor versions; check the source and device inventory before selecting a sketch for a board.

### Vital-Sign Sensor

`VitalSignsSensor.ino` is a multi-sensor ESP32 firmware sketch. Its documented sensor inputs include a MAX30102 for heart rate/SpO2, an NTC thermistor for temperature, a moisture probe, and a battery voltage input. It includes Wi-Fi provisioning/configuration, device-side telemetry, packet sequence/uptime information, and a local setup/diagnostic web interface. The alternate version is `VitalSignsSensor2.ino`.

### Moisture Sensor

`WetnessSensor.ino` is the ESP32 moisture device sketch. It supports digital/analog moisture configurations, ADC sampling and percentage conversion, battery telemetry, Wi-Fi configuration, device settings stored in NVS/Preferences, and a local setup interface. The alternate version is `WetnessSensor2.ino`.

### Device Provisioning and Pairing

Device registration and patient pairing are handled by caregiver/facility/system administration routes. The backend whitelist stores device identity and a token hash used during sensor authentication. Device setup defaults embedded in firmware are development defaults; replace them during provisioning and use unique credentials/tokens per device. Never treat a shared sample token or setup password as secure deployment configuration.

Board pin assignments, sensor types, calibration constants, server URL, serial format, and supported payload must match the actual hardware and backend route. Review [Known integration details](#known-integration-details) before flashing or commissioning hardware.

## Web Application

The web client is a React 18 + TypeScript application built with Vite. Source is under `web-app/src/`; Vite configuration and package scripts are in `web-app/`.

```bash
cd web-app
npm install
npm run dev
```

For a production bundle, use `npm run build`. The app bootstrap is `src/main.tsx`; route composition and protected navigation are in `src/App.tsx`. API/client configuration is in `src/lib/config.ts`, authentication state in `src/lib/auth-context.tsx`, and role/module defaults in `src/lib/rbac-registry.ts`.

### Main Web Areas

- **Overview dashboards:** general, caregiver, medical-staff, facility, and system-administration summaries.
- **Patient records:** patient roster, onboarding, profiles, histories, baselines, care logs, and care-team management.
- **Device management:** registration, patient assignment, status/diagnostics, topology, firmware, and device governance views.
- **Alerts and AI insights:** alert lists, history, acknowledgement, clinical insights, and cross-client synchronization.
- **Reports:** caregiver/clinical summaries, trends, anomaly history, moisture/hygiene reporting, and report export components.
- **Staff and assignments:** invitations, staff management, patient assignments, access and permission management.
- **Security and compliance:** audit views, access controls, consent/compliance screens, and system settings.
- **Schedules and care coordination:** calendars, reminders, care tasks, medication-related interfaces, and patient/caregiver workflows.

Role-specific hub components are in `src/components/hubs/`, with facility administration in `src/components/facility-admin/`, system administration in `src/components/sysadmin/`, and reusable UI components in `src/components/ui/`. UI permissions improve navigation clarity but do not replace API authorization.

The repository includes `netlify.toml` for web hosting configuration. Deployment still requires correct API base URL, allowed backend origins, build configuration, and environment management for the target environment.

## Mobile Application

The mobile client is a Flutter/Dart application under `mobile-app/`. It uses Flutter SDK 3.x constraints and packages for HTTP, secure storage, biometrics, image picking, local authentication, PDF creation, and UI styling.

```bash
cd mobile-app
flutter pub get
flutter run
```

Use the Flutter tooling and platform-specific setup for Android/iOS builds. Confirm a device/emulator can reach the backend host; `localhost` from a physical phone refers to the phone itself.

`lib/main.dart` initializes preferences, loads `.env`, initializes alert notification monitoring, and starts the app. `SessionGate` checks a saved session and validates it against the permissions endpoint. `lib/services/api_service.dart` centralizes URI construction, headers, authentication, response parsing, and API calls. Session model/storage code is under `lib/models/` and `lib/services/`.

### Main Mobile Areas

The `lib/pages/` directory contains login/start/profile flows, dashboard, patient/device management, assignments, reports, settings, notifications, medication tracking, AI insights, and manual/help pages. `lib/widgets/` contains shared patient/tour components; `lib/theme/` defines visual styles. Alert and schedule services handle client-side notification/synchronization and reminder behavior.

Mobile configuration currently declares `.env` as a Flutter asset. Do not put server secrets, database credentials, signing secrets, or privileged API keys in a client-side environment file: values bundled into a mobile app can be extracted. The app should contain only public configuration such as the API base URL.

## Installation and Setup

### Prerequisites

- Git
- Node.js and npm compatible with the dependency manifests
- Python 3 with the packages required by the inference code/model
- Flutter SDK and platform tooling for mobile work
- PostgreSQL database/schema accessible to the backend
- Arduino IDE or ESP32-compatible build/upload tooling and the libraries required by the selected firmware

### Backend

1. Create a local environment file for backend configuration. Never commit it.
2. Configure PostgreSQL access (`DATABASE_URL` or the `DB_*` values), a strong `JWT_SECRET`, and any email/provider settings required for the flows you intend to exercise.
3. Install backend dependencies and start the API:

   ```bash
   cd backend
   npm install
   npm start
   ```

4. Confirm database schema/migrations are prepared for the target environment and inspect server logs for startup errors.

### Web

1. Configure the web API base URL using the configuration mechanism in `web-app/src/lib/config.ts` and the Vite environment convention used by the source.
2. Install dependencies and run the Vite development server:

   ```bash
   cd web-app
   npm install
   npm run dev
   ```

### Mobile

1. Set the API base URL in local app configuration (`mobile-app/.env` is loaded by the app).
2. Install packages and launch on an emulator/device:

   ```bash
   cd mobile-app
   flutter pub get
   flutter run
   ```

3. For a physical device, use a host address reachable over the LAN or a deployed HTTPS endpoint.

### Inference Service and Devices

The Python inference dependency set and standalone HTTP service should be configured according to their source files and model requirements. Device firmware must be built for the correct ESP32 board, provisioned with unique device/network credentials, and configured to send the payload expected by the selected backend ingestion endpoint. See [Known integration details](#known-integration-details).

## Environment Configuration

Variable names and fallback behavior can vary by module. Search the source for the exact variable before deployment. Common configuration categories include:

| Category | Examples / purpose |
|---|---|
| API runtime | `PORT`, `FRONTEND_URL`, CORS allowed origins |
| Database | `DATABASE_URL` or `DB_USER`, `DB_HOST`, `DB_NAME`, `DB_PASSWORD`, `DB_PORT` |
| Authentication | `JWT_SECRET` |
| Email | `EMAIL_USER`/`SMTP_USER`, `EMAIL_PASS`/`SMTP_PASS`, provider API key such as `RESEND_API_KEY` |
| Web client | API base URL and deployment-specific public frontend configuration |
| Mobile client | `API_BASE_URL` in local `.env` |
| Device | API endpoint, serial, unique device token, Wi-Fi credentials, sensor type/calibration, setup portal password |

Use separate values for development, staging, and production. Keep private keys and passwords in deployment secret storage. Never commit populated `.env` files. Rotate any credential that has been committed, embedded in firmware, shared, or included in screenshots/logs.

## Security and Privacy

This system handles sensitive health, identity, and care-team data. Before real deployment:

- Enforce HTTPS/TLS for all client and device traffic; do not ship a production configuration that relies on plain HTTP.
- Use a strong random JWT signing secret and rotate credentials through a planned process.
- Give each device a unique high-entropy token, store only a hash server-side, and have a revocation/rotation process.
- Replace firmware demo defaults and protect provisioning/setup access. Firmware can be inspected and credentials compiled into it should not be treated as secret.
- Enforce authorization and patient/facility scoping in every backend route; validate access with negative cases as well as successful workflows.
- Restrict database network access, use least-privilege database credentials, back up data, and test restore procedures.
- Minimize PHI in application logs, diagnostic payloads, analytics, and exported files. Protect audit records and report downloads.
- Configure CORS, rate limits, upload restrictions, email providers, and file storage for the deployment environment.
- Review applicable privacy, security, medical-device, and healthcare regulations with qualified organizational reviewers. Source comments mentioning standards do not establish compliance or certification.

## Operations and Troubleshooting

- **API cannot connect to PostgreSQL:** verify database URL/host, credentials, network allowlists, TLS mode, schema, and migrations.
- **Browser request blocked:** confirm the exact frontend origin is included in backend CORS configuration and the API URL is correct.
- **Mobile app cannot reach API:** check the configured URL, HTTPS/certificate behavior, emulator networking, and phone/LAN firewall routing.
- **Device reading rejected:** verify serial and token pair, active whitelist row, assignment, header names, request JSON, supported ranges, and ingestion URL.
- **No AI result:** check Python availability/dependencies, model and scaler file presence, worker path resolution, and inference logs.
- **Client sees no alert:** check that the reading was stored, rule/baseline evaluation completed, alert was persisted, the user's patient access is valid, and alert synchronization is active.
- **Firmware update not available:** check uploaded firmware metadata/version, device compatibility, backend download routes, and the device's update/check-in flow.

## Known Integration Details

- `backend/routes/sensorRoutes.js` mounts sensor ingestion at `/api/sensor/reading` and expects `X-Device-Serial` and `X-Device-Token` headers.
- The current ESP32 vital-sign and moisture sketches define a default server URL ending in `/api/device/data`. That path does not match the mounted Express ingestion path above. Verify the active firmware's actual request path and payload, then configure firmware/backend consistently before expecting live readings. Do not assume that changing the URL alone is sufficient; check payload field names and authentication headers too.
- A separate inference HTTP service exists alongside the backend's Python worker integration. Determine which path a deployment actually uses before configuring health checks or relying on a standalone inference endpoint.
- The project contains multiple firmware versions and multiple schema/migration utilities. Confirm the chosen version and migration order against the target environment.
- A firmware binary, local build, or populated database is not required to understand the source and may not be appropriate to commit or publish.

## Project Limitations

This repository contains substantial application code and supporting artifacts, but its presence alone does not prove that all environments, hardware revisions, routes, migrations, or model assets are mutually compatible. Review deployment-specific configuration and perform appropriate engineering, security, clinical, and device validation before operational use. This documentation is a source map and setup aid, not clinical guidance or a substitute for validation.

## Project Information and Credits

This repository contains the consolidated source code and supporting project documentation for the ALAGA college thesis project. The project title is **Alaga: A Smart Diaper and Vital Signs Monitoring System Utilizing One-Class SVM Algorithm with Mobile Integration for Infant, Patient Comfort and Caregiver Efficiency**.

The study was prepared for the Information and Communications Technology Program of STI College Novaliches in partial fulfilment of the requirements for the degree of Bachelor of Science in Computer Science.

The repository brings together ESP32 sensor firmware, the backend API and database assets, AI inference components, and the web and mobile applications in one thesis submission repository.

Before running any database migration or deployment operation, review the relevant script and confirm the target environment. Never commit local environment files, credentials, or private patient data to the repository.

### Denisse Andrea M. Cabanela — System Analyst and Lead Programmer

- Analyzed system requirements and translated care and monitoring workflows into technical features.
- Contributed to system architecture and coordination across the backend, database, AI inference, web, mobile, and device integration components.
- Led implementation work, integration, and technical problem-solving across the system modules.
- Prepared and maintained technical documentation to support development, integration, and project handover.

### Princess Althea G. Nivera — Project Manager and Quality Assurance

- Coordinated project planning, milestones, task assignments, and team communication.
- Tracked project requirements and implementation progress across the system components.
- Supported quality assurance by preparing test scenarios, reviewing expected workflows, and recording issues found during evaluation.
- Coordinated retesting and follow-up on reported issues and helped document project status and quality findings.

## Ownership, Rights, and Legal Notice

ALAGA-specific source code, documentation, designs, and other project materials are attributed to the project authors, subject to applicable institutional policies, agreements, and third-party rights. This notice summarizes project attribution and does not replace any applicable institutional policy or written agreement.

Third-party libraries, frameworks, model assets, APIs, and other external materials remain subject to their respective owners' licenses and terms. Their inclusion in this repository does not transfer ownership or grant rights beyond those terms. Check the relevant license and service terms before copying, modifying, redistributing, or deploying third-party components.

Unless a separate license or written permission says otherwise, access to this repository should not be interpreted as a grant to reuse or redistribute original ALAGA project materials. Sensor readings and anomaly outputs are intended as software decision-support information; they are not a medical diagnosis or a substitute for assessment by qualified care professionals.
