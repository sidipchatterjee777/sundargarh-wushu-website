# SDWA Admin Portal — Association Staff User Guide

## Accessing the Portal
1. Open `/login` (also linked as **Admin Login** in the public website footer).
2. Sign in with your SDWA staff email and password. Repeated failed attempts against the same account or network are temporarily rate-limited.
3. After signing in, you are directed to `/admin`. Only modules and tabs authorised for your assigned role appear.

## Routine Tasks
- **Website Content (`Website Content` tab):** Select a section (News, Events, Ticker, Gallery, Dojos, Achievements, FAQs, About, Contact, etc.).
  - **Single-block sections** (e.g., Homepage Ticker, Hero Banner, Contact Details): edit fields and click **Save Changes**.
  - **List sections** (e.g., News, Events, Gallery Albums): use **Add New**, **Edit**, **Hide / Show** (soft draft toggle), and **Delete** (requires inline confirmation).
  - Protected fields (e.g., committee `Official Designation` and `Verified Official Record` badges) appear read-only unless your role holds the corresponding approval/field permission.
- **Visitor Enquiries (`Enquiries` tab):** View inbound Contact page submissions newest-first. Phone numbers and email addresses are hidden unless your role is permitted to view them. Deleting an enquiry asks for confirmation and records a non-PII audit entry.
- **Staff & Users (`Users & Access` tab):** Create subordinate accounts, reset temporary passwords (immediately signs out the user's older sessions), toggle Active/Inactive status, and reassign roles/organisation units within your permitted hierarchy.
- **Roles & Permissions (`Roles & Permissions` tab):** View roles strictly below your authority rank, create custom roles, or reassign users before deleting an unused custom role.
- **Organisation Units (`Organisation Units` tab):** Manage district, block, and club hierarchy. District HQ cannot be deactivated, and inactive units cannot accept new user assignments or new child units.
- **Audit Logs (`Audit Logs` tab):** Review sign-ins, sign-outs, role changes, user changes, CMS edits, enquiry deletions, and denied access attempts.
- **My Account (`My Account` tab):** Change your own password (minimum 12 characters). All older sessions are signed out automatically while your current browser session refreshes cleanly.

## Lost Password Recovery
There is no public password reset email flow. Contact your Association Admin or Platform Admin to issue a temporary password, then change it immediately under **My Account**.
