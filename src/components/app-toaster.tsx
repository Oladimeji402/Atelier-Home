"use client";

import { Toaster } from "sonner";

export function AppToaster() {
  return (
    <Toaster
      position="top-right"
      richColors
      closeButton
      toastOptions={{
        classNames: {
          toast: "font-sans border border-border shadow-sm",
          title: "text-sm font-bold",
          description: "text-xs text-muted",
        },
      }}
    />
  );
}
