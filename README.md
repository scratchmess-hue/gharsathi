# GharSathi (घरसाथी) — Diaspora Family Care & Errand Concierge for Nepal

A production-ready, mobile-first **Progressive Web App (PWA)** and **native Android APK** (`com.gharsathi.nepal`) built for Nepali families living abroad (Australia, US, UK, Europe, Japan, Gulf) to book vetted local companions and technicians in Nepal for their aging parents' healthcare, home maintenance, and daily errands.

GharSathi bridges the distance and trust gap through a transparent **Proof-of-Care Loop**: verified Citizenship/NID companions, live milestone tracking, timestamped photo proof, itemized NPR expense ledgers, and one-tap WhatsApp/Viber family updates.

---

## Proof Screenshots (Verified on Android 15 Device)

| Diaspora Family Dashboard | Proof-of-Care Timeline Loop |
| :---: | :---: |
| ![GharSathi Dashboard](docs/screenshots/dashboard-proof.jpg) | ![GharSathi Proof-of-Care Timeline](docs/screenshots/proof-timeline.jpg) |

---

## Complete User Tutorial

### 1. Demo Role Switcher & Localization (Top Bar)
- **Role Switcher**: Tap **Diaspora Family**, **Care Companion**, or **Operations Admin** in the top bar at any time. All state changes sync live across all three views and persist in `localStorage`.
- **Language Toggle (`नेपाली` / `EN`)**: Switches navigation, service categories, status badges, and Bikram Sambat dates between English and Nepali (Devanagari).
- **Currency Switcher (`AUD` / `USD` / `EUR` / `NPR`)**: Dynamically converts all service fees, booking totals, and monthly subscription plans.
- **Dual Date Display**: Every booking and proof log shows both Gregorian and Bikram Sambat dates (e.g., `Dec 19, 2026 | Poush 4, 2083`).
- **Reset Demo Data**: Tap the reset icon (`↻`) in the top-right corner to restore the pre-seeded Nepal demo dataset.

### 2. Diaspora Family Member Flow
1. **Home Dashboard**: View your parents' care cards (Hari Prasad Shrestha, 72 & Kamala Shrestha, 68 in Patan, Lalitpur), urgent medication refill alerts, the live active visit banner, and recent Proof-of-Care updates.
2. **Book a Service (4-Step Flow)**:
   - Tap **Book Service** (or **Services** tab) and choose a category (*Healthcare Care*, *Home & Property*, *Errands & Paperwork*).
   - Step 1: Select a parent profile.
   - Step 2: Pick a service (e.g., *Hospital Appointment Companion*, *Overhead Water Tank Cleaning*).
   - Step 3: Pick a date (with live BS date preview), Nepal Standard Time slot, and special instructions for the companion.
   - Step 4: Review the transparent fee breakdown and complete mock checkout (Visa / Mastercard / Apple Pay). The booking immediately appears in both **Care Companion** and **Operations Admin** views.
3. **Proof-of-Care Timeline**: Open the **Proof-of-Care** tab to track the 5-step milestone loop (`Booked` → `Companion Verified & Assigned` → `Arrived at Parent's Home` → `Task In Progress` → `Completed & Verified`), inspect timestamped photos and itemized NPR receipts, rate completed visits, or tap **Share to WhatsApp / Viber** to copy a formatted family update.
4. **Medical Vault (`Parents` tab)**: Add or edit parent profiles, preferred hospitals (Mediciti, Norvic, TUTH, Grande, Patan), emergency contacts (`+977`), and recurring medications with one-tap refill booking.

### 3. Care Companion Flow (Field Staff in Nepal)
1. Switch to **Care Companion** in the top bar and select any companion profile (e.g., *Sita Gurung*, *Bikash Tamang*, *Prakash Adhikari*, *Anita Thapa*).
2. **Today's Assigned Visits**: View parent address, landmark notes, special family instructions, and tap-to-call (`+977`) links.
3. **Guided Job Execution & Proof Upload**:
   - Check off guided checklist items and advance status (`Check In at Location` → `Begin Task`).
   - Upload a real photo from your phone gallery/camera (or tap **Attach Sample Camera Proof** for quick testing), log itemized expenses in **NPR**, write a caring summary note for the family abroad, and tap **Submit Proof & Complete**.
4. **Earnings & Payout Wallet (`Wallet` tab)**: View pending NPR earnings, family ratings, and withdraw via **eSewa**, **Khalti**, or **Bank Transfer**.

### 4. Operations Admin Flow
1. Switch to **Operations Admin** in the top bar.
2. **Live Dispatch (`Dispatch` tab)**: Filter bookings by status, monitor SLA status, and assign/reassign vetted companions to tasks.
3. **Companion Vetting (`Vetting` tab)**: Review Citizenship/National ID and Police Clearance badges and toggle **Approve / Suspend**.
4. **Business Metrics (`Metrics` tab)**: Monitor active diaspora subscriptions, Monthly Recurring Revenue (USD & NPR), completed tasks, average rating, and pending NPR payouts.

---

## Tech Stack & Project Structure
- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Vite, Lucide React
- **Android Wrapper**: Native Java `WebView` (`android-app/src/com/gharsathi/nepal/MainActivity.java`) serving the built PWA bundle over `https://appassets.gharsathi.local/` with native file-chooser support for camera/photo uploads.
- **Service Layer**: `src/services/storageService.ts` abstracts persistence cleanly so `localStorage` can be swapped for Supabase/Firebase, Stripe international payments, and eSewa/Khalti payout APIs.

### Running Locally
```bash
npm install
npm run dev
```

### Building Production Web Bundle & Signed Android APK
```bash
npm run build
python3 scripts/build_apk.py
```
The signed v2/v3 APK is generated at `release/GharSathi-v1.0.0.apk`.

---

## Future Scope & Roadmap
1. **Production Backend & Real-Time Sync**: Connect `storageService.ts` to Supabase (PostgreSQL + Row-Level Security + Realtime subscriptions) or Firebase Firestore for multi-device family sync.
2. **Payments & Local Disbursements**:
   - Integrate **Stripe** (Visa, Mastercard, Apple Pay, Google Pay) with multi-currency settlement for diaspora subscriptions and one-off bookings.
   - Integrate **eSewa**, **Khalti**, and **ConnectIPS** APIs for automated weekly companion payouts and pharmacy/hospital bill reimbursements.
3. **Automated Notifications & WhatsApp Business API**: Send automatic milestone alerts and Proof-of-Care photo summaries directly to family WhatsApp/Viber groups.
4. **Telehealth & Lab Integrations**: Direct HL7/FHIR or PDF report ingestion from Nepal Mediciti, Norvic, Samyak Diagnostic, and TUTH, plus optional video consultation bridge for diaspora children to join doctor visits live.
5. **Offline-First Field Companion App**: Background geolocation check-in verification, offline photo/receipt queueing for low-connectivity areas outside Kathmandu Valley, and Nepali voice-to-text summary notes.
