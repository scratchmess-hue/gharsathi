/**
 * Generates crisp, realistic inline SVG illustrations for Proof-of-Care photos
 * so the app works 100% offline with zero broken external image URLs.
 */

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const MOCK_PROOF_IMAGES = {
  prescription: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 320">
      <rect width="480" height="320" fill="#F5F5F4"/>
      <rect x="40" y="24" width="400" height="272" rx="12" fill="#FFFFFF" stroke="#D6D3D1" stroke-width="2"/>
      <rect x="40" y="24" width="400" height="54" rx="12" fill="#0F766E"/>
      <rect x="40" y="60" width="400" height="18" fill="#0F766E"/>
      <text x="64" y="57" font-family="sans-serif" font-size="18" font-weight="bold" fill="#FFFFFF">NEPAL MEDICITI PHARMACY</text>
      <text x="64" y="108" font-family="sans-serif" font-size="14" font-weight="bold" fill="#1C1917">Rx: Hari Prasad Shrestha (Age 72)</text>
      <text x="64" y="130" font-family="sans-serif" font-size="12" fill="#57534E">Refill Verified • Patan, Lalitpur</text>
      <line x1="64" y1="146" x2="416" y2="146" stroke="#E7E5E4" stroke-width="1.5"/>
      <text x="64" y="172" font-family="monospace" font-size="13" fill="#1C1917">1. Metformin 500mg (60 tabs) .... NPR 420</text>
      <text x="64" y="198" font-family="monospace" font-size="13" fill="#1C1917">2. Amlodipine 5mg (30 tabs) ..... NPR 280</text>
      <text x="64" y="224" font-family="monospace" font-size="13" fill="#1C1917">3. Atorvastatin 10mg (30 tabs) .. NPR 540</text>
      <line x1="64" y1="242" x2="416" y2="242" stroke="#E7E5E4" stroke-width="1.5"/>
      <text x="64" y="268" font-family="sans-serif" font-size="15" font-weight="bold" fill="#0F766E">TOTAL PAID: NPR 1,240</text>
      <circle cx="385" cy="262" r="22" fill="#FEF3C7" stroke="#D97706" stroke-width="2"/>
      <text x="370" y="267" font-family="sans-serif" font-size="11" font-weight="bold" fill="#B45309">PAID</text>
    </svg>
  `),
  medicinePack: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 320">
      <rect width="480" height="320" fill="#FAF9F6"/>
      <rect x="60" y="45" width="360" height="230" rx="16" fill="#FFFFFF" stroke="#E7E5E4" stroke-width="2"/>
      <rect x="90" y="80" width="130" height="90" rx="10" fill="#CCFBF1" stroke="#0F766E" stroke-width="2"/>
      <text x="106" y="118" font-family="sans-serif" font-size="14" font-weight="bold" fill="#0F766E">MORNING</text>
      <text x="106" y="140" font-family="sans-serif" font-size="12" fill="#115E59">Metformin 500mg</text>
      <text x="106" y="156" font-family="sans-serif" font-size="12" fill="#115E59">Amlodipine 5mg</text>
      <rect x="260" y="80" width="130" height="90" rx="10" fill="#FEF3C7" stroke="#D97706" stroke-width="2"/>
      <text x="276" y="118" font-family="sans-serif" font-size="14" font-weight="bold" fill="#B45309">EVENING</text>
      <text x="276" y="140" font-family="sans-serif" font-size="12" fill="#92400E">Atorvastatin 10mg</text>
      <text x="276" y="156" font-family="sans-serif" font-size="12" fill="#92400E">Vitamin D3</text>
      <rect x="90" y="195" width="300" height="48" rx="8" fill="#F0FDF4" stroke="#16A34A" stroke-width="1.5"/>
      <text x="112" y="224" font-family="sans-serif" font-size="14" font-weight="bold" fill="#15803D">✓ Weekly Pillbox Organized &amp; Labeled</text>
    </svg>
  `),
  hospitalCheckin: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 320">
      <rect width="480" height="320" fill="#ECFDF5"/>
      <rect x="48" y="36" width="384" height="248" rx="16" fill="#FFFFFF" stroke="#A7F3D0" stroke-width="2"/>
      <rect x="48" y="36" width="384" height="60" rx="16" fill="#0F766E"/>
      <rect x="48" y="74" width="384" height="22" fill="#0F766E"/>
      <text x="72" y="72" font-family="sans-serif" font-size="18" font-weight="bold" fill="#FFFFFF">NORVIC INTERNATIONAL HOSPITAL</text>
      <text x="72" y="130" font-family="sans-serif" font-size="15" font-weight="bold" fill="#1C1917">OPD Token #A-104 • Endocrinology</text>
      <text x="72" y="156" font-family="sans-serif" font-size="13" fill="#57534E">Patient: Hari Prasad Shrestha</text>
      <text x="72" y="178" font-family="sans-serif" font-size="13" fill="#57534E">Companion: Sita Gurung (RN Verified)</text>
      <rect x="72" y="204" width="336" height="52" rx="10" fill="#FEF3C7"/>
      <text x="90" y="235" font-family="sans-serif" font-size="13" font-weight="bold" fill="#92400E">Vitals Checked: BP 128/80 mmHg • Sugar 134 mg/dL</text>
    </svg>
  `),
  waterTank: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 320">
      <rect width="480" height="320" fill="#F0F9FF"/>
      <rect x="56" y="36" width="368" height="248" rx="16" fill="#FFFFFF" stroke="#BAE6FD" stroke-width="2"/>
      <circle cx="240" cy="145" r="76" fill="#E0F2FE" stroke="#0284C7" stroke-width="4"/>
      <circle cx="240" cy="145" r="56" fill="#7DD3FC" fill-opacity="0.4"/>
      <path d="M214 145l18 18 36-38" fill="none" stroke="#0F766E" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="118" y="252" font-family="sans-serif" font-size="15" font-weight="bold" fill="#0F766E">1000L Rooftop Tank Sanitized &amp; Flushed</text>
    </svg>
  `),
};
