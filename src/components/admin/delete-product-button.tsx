"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

export function DeleteProductButton({ id }: { id: string }) {
  const router = useRouter();

  async function onDelete() {
    if (!confirm("Delete this product?")) return;
    const supabase = createClient();
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) {
      toast.error("Could not delete product", { description: error.message });
      return;
    }
    toast.success("Product deleted");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={onDelete}
      className="text-xs text-accent hover:underline"
    >
      Delete
    </button>
  );
}
