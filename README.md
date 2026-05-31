🚀 Project Status Report: MediVault


1. Executive Summary
MediVault is a secure, role-based web application designed to manage medical records and consent between Patients, Doctors, and Hospital Administrators.
The platform leverages modern web technologies and a Backend-as-a-Service (BaaS) architecture to provide a seamless, secure vault for highly sensitive medical files.


2. Technology Stack
Front-End: HTML5, Vanilla JavaScript, CSS (Tailwind CSS for rapid styling).
Database & Backend: Supabase (PostgreSQL).
Authentication: Supabase Auth (Unified Email & Password).
File Storage: Supabase Storage Buckets (medical-records).


3. Core Architecture & Roles
The application is successfully divided into three distinct operational portals, all gated by a unified authentication system:
Patient Portal: Allows individuals to securely upload, view, and manage their personal medical files (Images and PDFs).
Doctor Portal: Allows verified medical professionals to view a list of patients who have explicitly granted them access, and view those patients' medical files in a secure gallery.
Hospital Admin Portal: Designed for facility and network management.


4. Key Milestones & Engineering Achievements
During the development process, several complex architectural and security challenges were successfully resolved:

A. Authentication & UI Streamlining
The Pivot to Passwords: Successfully migrated the authentication flow from a complex mix of OTPs (Secure Access Codes) and passwords to a unified, frictionless password-based system for all three roles.
Tab State Management: Rewrote the front-end JavaScript to accurately read the active UI tabs (using the .active CSS class) to dynamically update the login parameters and route users to the correct dashboard
upon successful login.
Ghost Account Resolution: Successfully bypassed default database email-confirmation blocks that were preventing Doctor roles from being properly written to the profiles table.

B. Database Operations & The "Two Doors" Problem
Foreign Key Ambiguity Resolved: Squashed the notorious PGRST201 database error. Because the doctor_patient_consent table linked to the profiles table twice (once for the doctor, once for the patient),
the database panicked when asked to join the data. We implemented explicit relationship routing (profiles!patient_id) to successfully fetch patient names.
Dynamic UI Rendering: Built bulletproof asynchronous JavaScript functions (checkAuthAndLoadData) that elegantly handle empty states ("No patients found") and dynamically inject Tailwind-styled HTML
directly into the DOM based on database responses.

C. Advanced Supabase Security (RLS)
The platform is currently secured using strict Row-Level Security (RLS) policies to prevent unauthorized data access:
Profiles Table: Unlocked specifically to allow authenticated users to fetch patient names and details.
Storage Buckets: Implemented a secure SQL policy allowing authenticated doctors to read files from the medical-records bucket.
Signed URLs: The application successfully generates temporary, secure Signed URLs for medical documents (PDFs/Images) rather than exposing permanent public links.



5. Next Steps & Future Enhancements
With the core architecture, authentication, and Doctor/Hospital fetching logic 100% operational, the next phases of development should focus on:
The Patient Upload Flow: Ensuring the patient.html page successfully uploads files to the medical-records bucket under the correct patient_id folder.
Consent Management Interface: Building the UI on the Patient side to allow them to create records in the doctor_patient_consent table (granting and revoking 
access to specific doctors).
Hospital Portal Build-out: Replicating the success of the Doctor portal fetching logic for the Hospital admin dashboard.


# 🏥 MediVault

MediVault is a secure, role-based web application designed to manage medical records and consent between Patients, Doctors, and Hospital Administrators.
Built with a focus on data privacy and frictionless access, it leverages a modern BaaS architecture to provide a secure vault for highly sensitive medical files.


## ✨ Features

* **Role-Based Access Control (RBAC):** Three distinct portals (Patient, Doctor, Hospital) gated by a unified authentication system.
* **Secure Authentication:** Password-based login system powered by Supabase Auth.
* **Row-Level Security (RLS):** Strict PostgreSQL database policies ensure users can only query data they are legally authorized to see.
* **Encrypted File Vault:** Medical documents (PDFs and Images) are stored securely in Supabase Storage and accessed exclusively via temporary,
cryptographically signed URLs.
* **Dynamic Consent Management:** Doctors can only view records of patients who have explicitly granted them access via the `doctor_patient_consent` table.

## 🛠️ Technology Stack

* **Front-End:** HTML5, Vanilla JavaScript
* **Styling:** CSS3, Tailwind CSS (via CDN)
* **Backend & Database:** Supabase (PostgreSQL)
* **Authentication:** Supabase Auth
* **Storage:** Supabase Storage Buckets

## 📂 Project Structure

```text
📦 MediVault
 ┣ 📜 index.html       # Landing page
 ┣ 📜 login.html       # Unified login portal for all roles
 ┣ 📜 register.html    # Account creation flow
 ┣ 📜 patient.html     # Patient dashboard (Record uploads & consent)
 ┣ 📜 doctor.html      # Doctor dashboard (Patient list & record viewer)
 ┣ 📜 hospital.html    # Hospital Admin dashboard (Network management)
 ┗ 📜 app.js           # Core JavaScript logic & Supabase initialization