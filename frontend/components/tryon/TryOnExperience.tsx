"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CurrencyDisplay } from "@/components/shared/CurrencyDisplay";
import { toast } from "sonner";
import { ShoppingBag, Upload, Download, Share2, RefreshCw, Check, ArrowLeft, Sparkles } from "lucide-react";

interface TryOnExperienceProps {
  product: {
    id: string;
    name: string;
    description: string | null;
    price: number | null;
    currency?: string;
    category?: string;
    base_image_url: string;
  };
  tenant: {
    name: string;
    slug: string;
    settings: { brand_color?: string } | null;
    status: string;
  };
  qrUuid: string;
}

export function TryOnExperience({ product, tenant, qrUuid }: TryOnExperienceProps) {
  const [step, setStep] = useState<"upload" | "processing" | "result" | "error">("upload");
  const [file, setFile] = useState<File | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [shared, setShared] = useState(false);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const messages = [
    "Analyzing your style...",
    "Fitting the garment...",
    "Almost ready...",
  ];
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    if (step === "processing") {
      const interval = setInterval(() => {
        setProgress((p) => (p >= 95 ? 95 : p + 5));
        setMessageIndex((i) => (i + 1) % messages.length);
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [step, messages.length]);

  async function handleTryOn() {
    if (!file) return;
    setStep("processing");
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result !== "string") {
            reject(new Error("Could not read the selected photo."));
            return;
          }
          resolve(reader.result.split(",")[1] ?? "");
        };
        reader.onerror = () => reject(new Error("Could not read the selected photo."));
        reader.readAsDataURL(file);
      });
      const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
      const res = await fetch(`${apiUrl}/api/v1/try-on`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          qr_uuid: qrUuid,
          user_photo_base64: base64,
          content_type: file.type,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to start try-on");
      }
      setResultUrl(data.generated_image_url);
      setProgress(100);
      setStep("result");
    } catch (error) {
      setStep("error");
      toast.error(error instanceof Error ? error.message : "Try-on failed. Please try again.");
    }
  }

  const handleShare = async () => {
    const shareData = { url: window.location.href };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        // ignore share cancellation
      }
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareData.url);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    } else {
      toast.error("Sharing is not supported on this device");
    }
  };

  const handleDownload = async () => {
    if (!resultUrl) return;
    try {
      const res = await fetch(resultUrl);
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `tryon-result-${product.id}.jpg`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error("Failed to download image");
    }
  };

  const brandColor = tenant.settings?.brand_color || "#77561E";

  const activeStep = step === "processing" ? 1 : step === "result" ? 2 : 0;
  const reset = () => { setFile(null); setResultUrl(null); setProgress(0); setStep("upload"); };
  const hasPrice = product.price !== null && product.price !== undefined;
  const price = hasPrice && <CurrencyDisplay amount={product.price!} sourceCurrency={product.currency || "INR"} />;
  const pill = "h-10 px-4 flex items-center gap-2 rounded-full text-sm font-bold whitespace-nowrap";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="bg-card border-b border-border px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <Link href={`/store/${tenant.slug}`} className={`${pill} border border-border bg-muted`}>
            <ArrowLeft className="h-4 w-4" /> Back to product
          </Link>
          <h1 className="order-last w-full text-center sm:order-none sm:w-auto font-heading text-xl sm:text-2xl font-semibold">Virtual try-on studio</h1>
          {hasPrice ? (
            <Link href={`/payment?t=${tenant.slug}&p=${product.id}`} className={`${pill} text-white`} style={{ backgroundColor: brandColor }}>
              <ShoppingBag className="h-4 w-4" /> <span>Buy</span> {price}
            </Link>
          ) : <span />}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <ol className="flex justify-center gap-2 overflow-x-auto">
          {["1. Upload photo", "2. AI fitting", "3. Compare & save"].map((label, i) => (
            <li key={label} aria-current={i === activeStep ? "step" : undefined} className={`${pill} border ${i === activeStep ? "bg-primary border-primary text-primary-foreground" : "bg-card border-border"}`}>{label}</li>
          ))}
        </ol>

        <div className="grid lg:grid-cols-[2fr_3fr] gap-6 lg:gap-8 items-start">
          <aside className="order-last lg:order-first bg-card border border-border rounded-xl p-6 space-y-4">
            <div className="flex justify-between gap-2 text-xs font-bold">
              <span className="uppercase text-primary">Selected garment</span>
              <span>{product.category}</span>
            </div>
            <div className="relative aspect-[3/4] rounded-lg overflow-hidden bg-muted border border-border">
              <Image src={product.base_image_url} alt={product.name} fill className="object-cover" />
            </div>
            <div className="flex justify-between gap-3 font-bold">
              <h2 className="font-sans text-lg">{product.name}</h2>
              <p className="text-primary tabular-nums">{price}</p>
            </div>
          </aside>

          <section aria-live="polite" className="bg-card border border-border rounded-xl p-6 sm:p-8 space-y-6">
            {step === "upload" && (
              <>
                <div className="space-y-2">
                  <h2 className="font-heading text-[28px] sm:text-[32px] font-semibold">Upload your photo</h2>
                  <p className="text-sm text-muted-foreground max-w-md">Stand against a plain background with your full body visible and arms slightly away from your sides.</p>
                </div>
                <input id="photo-upload" type="file" accept="image/*" className="sr-only peer" onChange={(e) => setFile(e.target.files?.[0] || null)} />
                <label
                  htmlFor="photo-upload"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f?.type.startsWith("image/")) setFile(f); }}
                  className="relative flex flex-col items-center justify-center gap-2 min-h-72 overflow-hidden cursor-pointer rounded-lg border-2 border-dashed border-border bg-muted peer-focus-visible:ring-2 peer-focus-visible:ring-ring"
                >
                  {preview ? (
                    <Image src={preview} alt="Your photo" fill unoptimized className="object-contain" />
                  ) : (
                    <>
                      <Upload className="h-8 w-8 text-primary" />
                      <span className="font-bold">Drop a photo or browse</span>
                    </>
                  )}
                </label>
                <Button className="w-full h-12 font-bold text-white" style={{ backgroundColor: brandColor }} disabled={!file} onClick={handleTryOn}>
                  <Sparkles className="mr-2 h-4 w-4" /> Generate virtual try-on
                </Button>
              </>
            )}

            {step === "processing" && (
              <div className="py-16 space-y-6 text-center">
                <Sparkles className="mx-auto h-8 w-8 text-primary animate-pulse" />
                <h2 className="font-heading text-2xl font-semibold">{messages[messageIndex]}</h2>
                <Progress value={progress} />
                <p className="text-sm text-muted-foreground">This may take 10–30 seconds.</p>
              </div>
            )}

            {step === "result" && resultUrl && (
              <>
                <h2 className="font-heading text-2xl font-semibold">Your try-on result</h2>
                <div className="grid grid-cols-2 gap-3">
                  {[["Your photo", preview], ["Try-on", resultUrl]].map(([label, src]) => src && (
                    <figure key={label} className="space-y-2">
                      <div className="relative aspect-[3/4] rounded-lg overflow-hidden bg-muted border border-border">
                        <Image src={src} alt={label!} fill unoptimized={src === preview || src.startsWith("data:")} className="object-cover" />
                      </div>
                      <figcaption className="text-xs font-bold text-center">{label}</figcaption>
                    </figure>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button className="flex-1 h-12" onClick={handleDownload}><Download className="mr-2 h-4 w-4" /> Download</Button>
                  <Button variant="outline" className="flex-1 h-12" onClick={handleShare}>
                    {shared ? <><Check className="mr-2 h-4 w-4" /> Copied</> : <><Share2 className="mr-2 h-4 w-4" /> Share</>}
                  </Button>
                  <Button variant="outline" className="flex-1 h-12" onClick={reset}><RefreshCw className="mr-2 h-4 w-4" /> Try another</Button>
                </div>
              </>
            )}

            {step === "error" && (
              <div className="py-12 space-y-4 text-center">
                <h2 className="font-heading text-2xl font-semibold">We couldn’t create your try-on</h2>
                <p className="text-muted-foreground">Try again with a different photo.</p>
                <Button className="h-12 px-8 text-white" style={{ backgroundColor: brandColor }} onClick={reset}>Try again</Button>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
