"use client";

import { Input } from "@/components/ui/input";

import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";

export function SearchInput({ defaultValue }: { defaultValue?: string }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

  const handleSearch = useDebouncedCallback((term: string) => {
    const params = new URLSearchParams();

    if (term) {
      params.set("search", term);
      // Always navigate to posts page with search term
      replace(`/posts?${params.toString()}`);
    } else {
      // If search is cleared, go to posts page without params
      replace("/posts");
    }
  }, 300);

  return (
    <Input
      type="text"
      name="search"
      placeholder="search posts..."
      defaultValue={defaultValue}
      onChange={(e) => handleSearch(e.target.value)}
    />
  );
}
