"use client";

import { SearchTrigger } from "./search-trigger";

export function HeaderSearchInput() {
  // Always show search input in header
  return (
    <div className="hidden md:block">
      <SearchTrigger />
    </div>
  );
}
