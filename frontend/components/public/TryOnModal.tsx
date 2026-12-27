"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { Camera, Upload, Download, Share2, RefreshCw, Check, Sparkles } from "lucide-react";
import type { Product } from "@/types";

interface TryOnModalProps {
  product: Product;
  tenant: { name: string; slug: string; settings: { brand_color?: string } | null };
  open: boolean;
  onClose: () => void;
}

export function TryOnModal(props: TryOnModalProps) {
  // Key remounts the modal content whenever open changes, ensuring fresh state.
  return <TryOnModalContent key={props.open ? "open" : "closed"} {...props} />;
}

function TryOnModalContent({ product, tenant, open, onClose }: TryOnModalProps) {
  const [step, setStep] = useState<"landing" | "upload" | "processing" | "result" | "error">("landing");
  const [file, setFile] = useState<File | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [shared, setShared] = useState(false);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);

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

  useEffect(() => {
    return () => {
      if (pollingRef.current) clearTimeout(pollingRef.current);
    };
  }, []);

  async function pollSession(id: string) {
    const res = await fetch(`/api/tryon/${id}`);
    const data = await res.json();
    if (data.status === "completed") {
      setResultUrl(data.generated_image_url);
      setProgress(100);
      setStep("result");
    } else if (data.status === "failed") {
      setStep("error");
      toast.error(data.error || "Try-on failed");
    } else {
      pollingRef.current = setTimeout(() => pollSession(id), 3000);
    }
  }

  async function handleTryOn() {
    if (!file) return;
    setStep("processing");

    const base64 = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve((reader.result as string).split(",")[1]);
      reader.readAsDataURL(file);
    });

    const res = await fetch("/api/tryon", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        qr_uuid: product.qr_code_uuid,
        user_photo_base64: base64,
        category: product.category || "DRESS",
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      setStep("error");
      toast.error(data.error || "Failed to start try-on");
      return;
    }

    if (data.status === "completed") {
      setResultUrl(data.generated_image_url);
      setProgress(100);
      setStep("result");
    } else {
      pollSession(data.session_id);
    }
  }

  const handleDownload = async () => {
    if (!resultUrl) return;
    try {
      const res = await fetch(resultUrl);
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `tryon-${product.id}.jpg`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error("Failed to download image");
    }
  };

  const brandColor = tenant.settings?.brand_color || "#77561E";

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md p-0 overflow-hidden border-border bg-background rounded-3xl">
        <DialogHeader className="px-5 pt-5 pb-0">
          <DialogTitle className="text-lg text-primary flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center">
              <Sparkles className="h-3.5 w-3.5 text-white" />
            </div>
            AI Try-On
          </DialogTitle>
        </DialogHeader>

        <div className="p-5">
          {step === "landing" && (
            <div className="space-y-4">
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-muted border border-border">
                <Image src={product.base_image_url} alt={product.name} fill className="object-cover" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-primary">{product.name}</p>
                <p className="text-sm text-primary">Upload a photo to see how this looks on you.</p>
              </div>
              <Button
                className="w-full h-12 rounded-2xl text-white border-0 shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition"
                style={{ backgroundColor: brandColor }}
                onClick={() => setStep("upload")}
              >
                <Camera className="mr-2 h-4 w-4" /> Start Try-On
              </Button>
            </div>
          )}

          {step === "upload" && (
            <div className="space-y-4">
              <h3 className="font-semibold text-primary">Upload your photo</h3>
              <p className="text-sm text-primary">
                Stand against a plain background, full body visible, arms slightly away from body.
              </p>
              <div className="border-2 border-dashed border-border rounded-2xl p-8 text-center hover:bg-muted transition-colors bg-white/60">
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="hidden"
                  id="tryon-photo-upload"
                />
                <label htmlFor="tryon-photo-upload" className="cursor-pointer block">
                  <Camera className="mx-auto h-8 w-8 mb-2 text-primary" />
                  <span className="text-sm font-medium text-primary">Tap to take or upload a photo</span>
                </label>
              </div>
              {file && <p className="text-sm text-center text-primary">Selected: {file.name}</p>}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1 h-12 rounded-xl border-border text-primary hover:bg-muted"
                  onClick={() => setStep("landing")}
                >
                  Back
                </Button>
                <Button
                  className="flex-1 h-12 rounded-xl text-white border-0 shadow-md shadow-primary/25"
                  style={{ backgroundColor: brandColor }}
                  disabled={!file}
                  onClick={handleTryOn}
                >
                  <Upload className="mr-2 h-4 w-4" /> Generate
                </Button>
              </div>
            </div>
          )}

          {step === "processing" && (
            <div className="space-y-5 text-center py-6">
              <div className="w-14 h-14 mx-auto rounded-full bg-muted flex items-center justify-center animate-pulse">
                <Sparkles className="h-7 w-7 text-primary" />
              </div>
              <h3 className="text-lg font-bold text-primary">{messages[messageIndex]}</h3>
              <Progress value={progress} className="w-full h-2 bg-secondary" />
              <p className="text-sm text-primary">This may take 10-30 seconds</p>
            </div>
          )}

          {step === "result" && resultUrl && (
            <div className="space-y-4">
              <h3 className="font-semibold text-primary">Your try-on result</h3>
              <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-muted border border-border">
                <Image src={resultUrl} alt="Try-on result" fill className="object-cover" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  className="rounded-xl border-border text-primary hover:bg-muted"
                  onClick={handleDownload}
                >
                  <Download className="mr-2 h-4 w-4" /> Download
                </Button>
                <Button
                  variant="outline"
                  className="rounded-xl border-border text-primary hover:bg-muted"
                  onClick={async () => {
                    if (navigator.share) {
                      try {
                        await navigator.share({ url: window.location.href });
                      } catch {}
                    } else if (navigator.clipboard) {
                      await navigator.clipboard.writeText(window.location.href);
                      setShared(true);
                      setTimeout(() => setShared(false), 2000);
                    }
                  }}
                >
                  {shared ? <><Check className="mr-2 h-4 w-4" /> Copied</> : <><Share2 className="mr-2 h-4 w-4" /> Share</>}
                </Button>
              </div>
              <Button
                className="w-full rounded-xl border-border text-primary bg-muted hover:bg-secondary"
                variant="secondary"
                onClick={() => { setStep("upload"); setFile(null); setResultUrl(null); setProgress(0); }}
              >
                <RefreshCw className="mr-2 h-4 w-4" /> Try Another
              </Button>
            </div>
          )}

          {step === "error" && (
            <div className="text-center space-y-4 py-6">
              <h3 className="text-xl font-bold text-primary">Something went wrong</h3>
              <p className="text-primary">Please try again with a different photo.</p>
              <Button
                className="w-full h-12 rounded-2xl text-white border-0 shadow-lg shadow-primary/25"
                style={{ backgroundColor: brandColor }}
                onClick={() => setStep("upload")}
              >
                Try Again
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
