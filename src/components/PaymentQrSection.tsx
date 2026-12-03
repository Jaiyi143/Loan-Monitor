import { useEffect, useState } from "react";
import { Download, Maximize2, QrCode, X } from "lucide-react";

interface QrMethod {
  id: string;
  name: string;
  network: string;
  accountName: string;
  accountHint: string;
  src: string;
  downloadName: string;
  badgeClasses: string;
}

const QR_METHODS: QrMethod[] = [
  {
    id: "gcash",
    name: "GCash",
    network: "InstaPay",
    accountName: "SE***E G.",
    accountHint: "+63 931 915 ••••",
    src: "/qr/gcash-qr.jpg",
    downloadName: "loan-monitor-gcash-qr.jpg",
    badgeClasses: "bg-blue-50 text-blue-900 border-blue-200",
  },
  {
    id: "maribank",
    name: "MariBank",
    network: "InstaPay",
    accountName: "SERGIE GOMEZ",
    accountHint: "Account ****9288",
    src: "/qr/maribank-qr.jpg",
    downloadName: "loan-monitor-maribank-qr.jpg",
    badgeClasses: "bg-amber-50 text-amber-900 border-amber-200",
  },
];

export function PaymentQrSection({ compact = false }: { compact?: boolean }) {
  const [expanded, setExpanded] = useState<QrMethod | null>(null);

  useEffect(() => {
    if (!expanded) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpanded(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [expanded]);

  return (
    <section className="space-y-3" aria-labelledby="payment-qr-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <QrCode className="h-4 w-4 text-slate-700" aria-hidden="true" />
          <h2 id="payment-qr-heading" className="text-base font-semibold text-slate-950">
            Scan to Pay
          </h2>
        </div>
        <p className="text-xs text-slate-500">
          Scan directly with GCash or MariBank, or save the QR image to upload in your app.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {QR_METHODS.map((item) => (
          <div key={item.id} className="ui-card flex flex-col justify-between p-4 sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-slate-950">{item.name}</h3>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${item.badgeClasses}`}
                  >
                    {item.network}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600 tabular-nums">
                  {item.accountName} · {item.accountHint}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setExpanded(item)}
              aria-label={`Enlarge ${item.name} QR code`}
              className="group relative mt-4 flex cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-3 transition-colors hover:border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
            >
              <img
                src={item.src}
                alt={`${item.name} InstaPay QR code for ${item.accountName}`}
                className={`w-auto rounded-md object-contain ${compact ? "h-52" : "h-64"}`}
              />
            </button>

            <div className="mt-3 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setExpanded(item)}
                className="ui-btn-secondary py-1.5 px-3 text-xs"
              >
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Enlarge</span>
              </button>
              <a
                href={item.src}
                download={item.downloadName}
                className="ui-btn-secondary py-1.5 px-3 text-xs"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Save QR</span>
              </a>
            </div>
          </div>
        ))}
      </div>

      {expanded && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="qr-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
          onClick={() => setExpanded(null)}
        >
          <div
            className="ui-card relative w-full max-w-md overflow-hidden p-5 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h3 id="qr-modal-title" className="text-base font-semibold text-slate-950">
                  {expanded.name} ({expanded.network})
                </h3>
                <p className="text-xs text-slate-500 tabular-nums">
                  {expanded.accountName} · {expanded.accountHint}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExpanded(null)}
                aria-label="Close QR preview"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 flex justify-center rounded-lg bg-slate-50 p-3">
              <img
                src={expanded.src}
                alt={`${expanded.name} InstaPay QR code`}
                className="max-h-[70vh] w-auto rounded-md object-contain"
              />
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <a href={expanded.src} download={expanded.downloadName} className="ui-btn-primary">
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Save QR</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
