import { NextResponse } from "next/server";
import { getAudit } from "@/lib/storage";

// Simple SVG-based OG image
export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const audit = await getAudit(params.id);
  const savings = audit?.result?.totalMonthlySavings ?? 0;
  const tools = audit?.result?.toolResults?.length ?? 0;
  const verdict = audit?.result?.overallVerdict ?? "optimal";

  const headline =
    savings > 0
      ? `$${savings.toLocaleString()}/mo in savings found`
      : "Stack is optimized";

  const subline =
    savings > 0
      ? `$${(savings * 12).toLocaleString()}/year · ${tools} tool${tools !== 1 ? "s" : ""} audited`
      : `${tools} tool${tools !== 1 ? "s" : ""} audited — well spent`;

  const accentColor = savings > 500 ? "#ff6b35" : savings > 0 ? "#00e5a0" : "#00e5a0";

  const svg = `
<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1200" y2="630" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0a0a0f"/>
      <stop offset="100%" stop-color="#111118"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect x="0" y="0" width="6" height="630" fill="${accentColor}"/>

  <!-- Logo area -->
  <rect x="60" y="52" width="40" height="40" rx="8" fill="${accentColor}"/>
  <line x1="70" y1="72" x2="90" y2="72" stroke="#0a0a0f" stroke-width="3.5" stroke-linecap="round"/>
  <line x1="80" y1="62" x2="80" y2="82" stroke="#0a0a0f" stroke-width="3.5" stroke-linecap="round"/>
  <text x="116" y="80" font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="26" fill="#f0f0f8">SpendScope</text>
  <text x="116" y="104" font-family="system-ui, -apple-system, sans-serif" font-size="16" fill="#8888aa">by Credex · credex.rocks</text>

  <!-- Main headline -->
  <text x="60" y="310" font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="${savings >= 1000 ? 80 : 88}" fill="${accentColor}">${headline}</text>
  <text x="60" y="380" font-family="system-ui, -apple-system, sans-serif" font-size="32" fill="#8888aa">${subline}</text>

  <!-- CTA -->
  <rect x="60" y="440" width="340" height="64" rx="10" fill="${accentColor}"/>
  <text x="230" y="481" font-family="system-ui, -apple-system, sans-serif" font-weight="700" font-size="22" fill="#0a0a0f" text-anchor="middle">Run your free audit →</text>

  <!-- Badge -->
  <rect x="60" y="548" width="200" height="36" rx="18" fill="rgba(136,136,170,0.12)" stroke="rgba(136,136,170,0.3)" stroke-width="1"/>
  <text x="160" y="572" font-family="system-ui, -apple-system, sans-serif" font-size="15" fill="#8888aa" text-anchor="middle">Free · No login</text>
</svg>`;

  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
