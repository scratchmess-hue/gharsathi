# GharSathi (घरसाथी) — Diaspora Family Care & Errand Concierge for Nepal

A mobile-first Progressive Web App (PWA) and Android APK built for Nepali families abroad (Australia, US, UK, Europe, Japan, Gulf) to book vetted local companions and technicians in Nepal with a transparent **Proof-of-Care Loop**.

## Key Features
- **3-Role Live Demo Switcher**: Seamlessly toggle between **Diaspora Family**, **Care Companion (Nepal)**, and **Operations Admin** with real-time synchronized state (`localStorage` + backend-ready `storageService`).
- **Nepal-First Localization**:
  - **English / Nepali (नेपाली)** UI toggle.
  - **USD / AUD / EUR / NPR** live currency switcher.
  - **Dual Date Display**: Gregorian + Bikram Sambat (e.g., `Dec 19, 2026 | Poush 4, 2083`).
  - **One-Tap WhatsApp / Viber Family Summary** generator.
- **Diaspora Family View**: Parent Care Cards, Medical Vault & Refill Reminders, Service Catalog & Monthly Plans, 4-step Booking Modal, and Interactive Proof-of-Care Timeline with timestamped photo gallery & itemized NPR expense ledger.
- **Care Companion View**: Today's Assigned Visits, Guided Checklist, Photo Upload (camera/file + sample proof), NPR Expense Logging, and eSewa/Khalti/Bank Payout Wallet.
- **Operations Admin View**: Live Dispatch & SLA Monitor, Companion Vetting Directory (Citizenship/NID & Police Clearance), and Business KPIs.

## Tech Stack
- React 19, TypeScript, Tailwind CSS v4, Vite, Lucide React
- Android WebView APK (`com.gharsathi.nepal`) with native asset serving & file upload support

## Running Locally
```bash
npm install
npm run dev
```

## Production Build & Android APK
```bash
npm run build
python3 scripts/build_apk.py
```
The signed release APK is output to `release/GharSathi-v1.0.0.apk`.
