import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const base = process.env.NEXT_PUBLIC_BASE_URL ?? "https://spendscope.credex.rocks";

  try {
    const res = await fetch(`${base}/api/audit-summary/${params.id}`, { next: { revalidate: 3600 } });
    if (!res.ok) throw new Error("not found");
    const data = await res.json();
    const savings = data.result?.totalMonthlySavings ?? 0;
    const tools = data.result?.toolResults?.length ?? 0;

    const title = savings > 0
      ? `AI Audit: $${savings.toLocaleString()}/mo in savings found`
      : "AI Audit: Stack is optimized";

    const description = `Free AI spend audit across ${tools} tool${tools !== 1 ? "s" : ""}. Built by Credex.`;

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        url: `${base}/audit/${params.id}`,
        images: [`${base}/api/og/${params.id}`],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [`${base}/api/og/${params.id}`],
      },
    };
  } catch {
    return {
      title: "AI Spend Audit — SpendScope",
      description: "Free AI spend audit by Credex.",
    };
  }
}

export default function AuditLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
