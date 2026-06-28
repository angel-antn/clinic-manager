# Database Design — Clinic Medical Records System

## Overview

The model consists of **3 tables**. Statistics (HU-15, HU-16, HU-17) are derived from aggregation queries on `medical_record_entry`; no auxiliary tables are required.

> **Note:** `user` is a reserved word in PostgreSQL. The table is named `app_user` to avoid conflicts.

---

## Entity Relationship Diagram

```
┌──────────────────────┐
│       app_user       │◄────────────────────────────────────────┐
├──────────────────────┤                                         │
│ PK  id               │                                         │
│     name             │                                         │
│     last_name        │                                         │
│     email            │──── UNIQUE                              │
│     password_hash    │                                         │
│     role             │  (admin | receptionist)                 │
│     is_active        │                                         │
│     otp_code_hash    │  (nullable, password reset)             │
│     otp_expires_at   │  (nullable)                             │
│ FK  created_by_id    │────────────────────────────────────────►│ (self-ref, nullable)
│     created_at       │                                         │
│     updated_at       │                                         │
│ FK  updated_by_id    │────────────────────────────────────────►│ (self-ref, nullable)
└──────────┬───────────┘
           │ 1
           │
           │ N
           ▼
┌──────────────────────┐        ┌──────────────────────────────────┐
│       patient        │        │       medical_record_entry       │
├──────────────────────┤        ├──────────────────────────────────┤
│ PK  id               │ 1    N │ PK  id                           │
│     id_number        │◄───────│ FK  patient_id                   │
│     name             │        │     visit_date                   │
│     last_name        │        │     reason                       │
│     birth_date       │        │     diagnosis                    │
│     sex              │        │     icd10_code    (nullable)     │
│     phone            │        │     treatment                    │
│     address          │        │     notes         (nullable)     │
│ FK  created_by_id    │        │ FK  created_by_id                │
│     created_at       │        │     created_at                   │
│     updated_at       │        │     updated_at                   │
│ FK  updated_by_id    │        │ FK  updated_by_id                │
└──────────────────────┘        └──────────────────────────────────┘
```

---

## Entities

### `app_user`

System users (clinic staff). The first admin is created via seed; all others are created from within the app by an admin.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK, DEFAULT gen_random_uuid() | Unique identifier |
| `name` | VARCHAR(100) | NOT NULL | First name |
| `last_name` | VARCHAR(100) | NOT NULL | Last name |
| `email` | VARCHAR(255) | NOT NULL, UNIQUE | Login identifier; not editable once created |
| `password_hash` | VARCHAR(255) | NOT NULL | bcrypt hash of the password |
| `role` | ENUM | NOT NULL | `admin` or `receptionist` |
| `is_active` | BOOLEAN | NOT NULL, DEFAULT true | Soft-disable access without deleting the record |
| `otp_code_hash` | VARCHAR(255) | NULLABLE | Hash of the one-time password used for password reset (RF-04). Null when no reset is pending |
| `otp_expires_at` | TIMESTAMPTZ | NULLABLE | Expiry of the active OTP (~10 min). The OTP is single-use: cleared after use or expiry |
| `created_by_id` | UUID | FK → app_user(id), NULLABLE | Null only for the first admin (seed) |
| `created_at` | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | Creation audit |
| `updated_at` | TIMESTAMPTZ | NULLABLE | Last modification audit |
| `updated_by_id` | UUID | FK → app_user(id), NULLABLE | Who made the last modification |

**Indexes:**
- UNIQUE on `email`
- `is_active` (frequent filter in user listing)

---

### `patient`

Patient personal data. The clinical record is built through associated entries.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK, DEFAULT gen_random_uuid() | Unique identifier |
| `id_number` | VARCHAR(50) | NOT NULL, UNIQUE | National ID, passport, etc.; not editable once registered |
| `name` | VARCHAR(100) | NOT NULL | First name |
| `last_name` | VARCHAR(100) | NOT NULL | Last name |
| `birth_date` | DATE | NOT NULL | Age is calculated at query time |
| `sex` | ENUM | NOT NULL | `male`, `female`, `other` |
| `phone` | VARCHAR(30) | NOT NULL | Contact phone |
| `address` | TEXT | NULLABLE | Home address (optional) |
| `created_by_id` | UUID | FK → app_user(id), NOT NULL | User who registered the patient |
| `created_at` | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | Creation audit |
| `updated_at` | TIMESTAMPTZ | NULLABLE | Last modification audit |
| `updated_by_id` | UUID | FK → app_user(id), NULLABLE | Who made the last modification |

**Indexes:**
- UNIQUE on `id_number`
- GIN/TRGM on `name`, `last_name` for partial-match search (HU-09)

---

### `medical_record_entry`

Clinical entries in the patient record. Entries can be edited or deleted by an admin.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK, DEFAULT gen_random_uuid() | Unique identifier |
| `patient_id` | UUID | FK → patient(id), NOT NULL | Patient this entry belongs to |
| `visit_date` | DATE | NOT NULL | Date of the visit (defaults to today) |
| `reason` | TEXT | NOT NULL | Chief complaint as reported by the patient |
| `diagnosis` | TEXT | NOT NULL | Free-text diagnosis or ICD-10 description |
| `icd10_code` *(optional)* | VARCHAR(10) | NULLABLE | ICD-10 code for standardization |
| `treatment` | TEXT | NOT NULL | Prescribed treatment |
| `notes` | TEXT | NULLABLE | Additional physician notes |
| `created_by_id` | UUID | FK → app_user(id), NOT NULL | Admin who created the entry |
| `created_at` | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | Creation timestamp |
| `updated_at` | TIMESTAMPTZ | NULLABLE | Last modification audit |
| `updated_by_id` | UUID | FK → app_user(id), NULLABLE | Who made the last modification |

**Indexes:**
- `patient_id` — frequent queries for a patient's record
- `(patient_id, visit_date)` — date range filter (HU-14, HU-15)
- `visit_date` — global visit statistics (HU-17)
- `diagnosis` (TRGM) — partial text search (HU-14)
- `icd10_code` — frequent disease ranking when ICD-10 is used (HU-16)

---

## Relationships Summary

| From | To | Type | Via | Notes |
|---|---|---|---|---|
| `app_user` | `app_user` | N:1 self-ref | `created_by_id` | Nullable (first admin has no creator) |
| `app_user` | `patient` | 1:N | `patient.created_by_id` | Who registered the patient |
| `app_user` | `medical_record_entry` | 1:N | `medical_record_entry.created_by_id` | Only admins create entries |
| `patient` | `medical_record_entry` | 1:N | `medical_record_entry.patient_id` | Full patient record |

---

## Design Notes

- **UUIDs as PK**: avoids collisions in future import or external integration scenarios.
- **Soft-delete for users**: the `is_active` flag allows disabling access without deleting, preserving authorship of historical entries (HU-07).
- **Statistics without extra tables**: all metrics (HU-15, HU-16, HU-17) are obtained with `COUNT`, `GROUP BY`, and date filters on `medical_record_entry`. No materialization needed at a small clinic's data volume.
- **Partial-text search**: enable the `pg_trgm` extension in PostgreSQL to support efficient `ILIKE '%text%'` queries on `name`, `last_name`, and `diagnosis` (HU-09, HU-14).
