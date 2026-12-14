// Shares a share image (MASTER_PROMPT_V2 §12.8). Web Share with the PNG file where the device supports it
// (WhatsApp is the usual target in India); otherwise the image downloads.

export async function shareImage(
  kind: "results" | "streak",
  id: string,
  query: Record<string, string | number | undefined>,
  title: string,
): Promise<"shared" | "downloaded" | "cancelled"> {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) if (value !== undefined) params.set(key, String(value));
  const res = await fetch(`/api/share/${kind}/${encodeURIComponent(id)}?${params.toString()}`);
  if (!res.ok) throw new Error("The share image could not be made. Try again.");
  const blob = await res.blob();
  const file = new File([blob], `finanz-${kind}.png`, { type: "image/png" });

  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ title, files: [file] });
      return "shared";
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return "cancelled";
      throw err;
    }
  }
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = file.name;
  anchor.click();
  URL.revokeObjectURL(url);
  return "downloaded";
}
