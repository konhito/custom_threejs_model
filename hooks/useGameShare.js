"use client";
import { useState, useCallback } from "react";
import { useTranslation } from "@/lib/useTranslation";

export function useGameShare({ selectedCountry }) {
  const [isSharing, setIsSharing] = useState(false);
  const { locale, t } = useTranslation();

  const handleShare = useCallback(async () => {
    if (isSharing || !selectedCountry) return;
    setIsSharing(true);

    try {
      const spanish = locale === "es";
      const flowerName = spanish ? t(`countries.${selectedCountry.id.toLowerCase()}.flowerName`) : selectedCountry.flowerName;
      const countryName = spanish ? t(`countries.${selectedCountry.id.toLowerCase()}.name`) : selectedCountry.country;
      const shareText = spanish ? `¡He devuelto el ${flowerName} al jardín en Guardianes de las Flores!` : `I restored the ${flowerName} in Guardians of the Flowers!`;
      const shareUrl = `https://aquamundi.org/game${spanish ? "?lang=es" : ""}`;
      const shareTitle = spanish ? "Guardianes de las Flores — ¡Victoria!" : "Guardians of the Flowers — Victory!";

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      canvas.width = 1200;
      canvas.height = 630;

      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      gradient.addColorStop(0, "#faf5ff");
      gradient.addColorStop(0.5, "#fce7f3");
      gradient.addColorStop(1, "#f0fdf4");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "rgba(147, 51, 234, 0.1)";
      for (let i = 0; i < 20; i++) {
        ctx.beginPath();
        ctx.arc(Math.random() * canvas.width, Math.random() * canvas.height, Math.random() * 30 + 10, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = "#7c3aed";
      ctx.font = "bold 72px Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(spanish ? "¡VICTORIA!" : "VICTORY!", canvas.width / 2, 120);

      ctx.fillStyle = "#059669";
      ctx.font = "bold 48px Arial, sans-serif";
      ctx.fillText(flowerName, canvas.width / 2, 200);

      ctx.fillStyle = "#6b7280";
      ctx.font = "italic 32px Arial, sans-serif";
      ctx.fillText(selectedCountry.flowerScientificName, canvas.width / 2, 250);

      ctx.fillStyle = "#10b981";
      ctx.font = "bold 36px Arial, sans-serif";
      ctx.fillText(countryName, canvas.width / 2, 310);

      ctx.fillStyle = "#7c3aed";
      ctx.font = "bold 42px Arial, sans-serif";
      ctx.fillText(spanish ? "Guardián de la Naturaleza" : "Guardian of Nature", canvas.width / 2, 390);

      ctx.fillStyle = "#ec4899";
      ctx.font = "bold 38px Arial, sans-serif";
      ctx.fillText(spanish ? "6/6 pétalos · Flor restaurada" : "6/6 petals · Flower restored", canvas.width / 2, 450);

      ctx.fillStyle = "rgba(59, 130, 246, 0.2)";
      ctx.fillRect(250, 490, 700, 80);
      ctx.strokeStyle = "#3b82f6";
      ctx.lineWidth = 4;
      ctx.strokeRect(250, 490, 700, 80);

      ctx.fillStyle = "#1e40af";
      ctx.font = "bold 44px monospace";
      ctx.fillText("🎮 aquamundi.org/game", canvas.width / 2, 545);

      const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("Image export failed");
          const file = new File([blob], "flower-victory.png", { type: "image/png" });
          if (navigator.share && navigator.canShare?.({ files: [file] })) {
            await navigator.share({ title: shareTitle, text: shareText, url: shareUrl, files: [file] });
          } else if (navigator.share) {
            await navigator.share({ title: shareTitle, text: shareText, url: shareUrl });
          } else {
            const link = document.createElement("a");
            link.download = "flower-victory.png";
            link.href = URL.createObjectURL(blob);
            link.click();
            URL.revokeObjectURL(link.href);
            let copied = false;
            try { await navigator.clipboard?.writeText(shareText + "\n" + shareUrl); copied = Boolean(navigator.clipboard); } catch {}
            alert(spanish ? `Imagen descargada.${copied ? " Mensaje copiado." : ""}` : `Image downloaded.${copied ? " Message copied." : ""}`);
          }
    } catch (error) {
      if (error.name !== "AbortError") alert(locale === "es" ? "No se pudo compartir. Inténtalo de nuevo." : "Sharing failed. Please try again.");
    } finally {
      setIsSharing(false);
    }
  }, [isSharing, selectedCountry, locale, t]);

  return { isSharing, handleShare };
}
