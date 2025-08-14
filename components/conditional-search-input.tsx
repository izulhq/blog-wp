"use client";

import { SearchInput } from "@/components/search-input";

export function HeaderSearchInput() {
  // Always show search input in header
  return (
    <div className="hidden md:block w-64">
      <SearchInput />
    </div>
  );
}
