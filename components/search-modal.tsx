"use client";

import { useState, useEffect, useRef } from "react";
import { Search, FileText, Tag, User, Clock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";
import { cn } from "@/lib/utils";

interface SearchResult {
  id: number;
  title: string;
  type: "post" | "category" | "tag";
  excerpt?: string;
  date?: string;
  slug?: string;
  name?: string;
}

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  // WordPress API search function via Next.js API route
  const searchContent = useDebouncedCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(
        `/api/search?q=${encodeURIComponent(searchQuery)}`
      );

      if (!response.ok) {
        throw new Error("Search request failed");
      }

      const data = await response.json();

      setResults(data.results || []);
      setSelectedIndex(0);
    } catch (error) {
      console.error("Search error:", error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, 300);

  useEffect(() => {
    searchContent(query);
  }, [query, searchContent]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
      setQuery("");
      setResults([]);
    }
  }, [isOpen]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (results[selectedIndex]) {
        handleSelect(results[selectedIndex]);
      } else if (query.trim()) {
        router.push(`/posts?search=${encodeURIComponent(query.trim())}`);
        onClose();
      }
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  const handleSelect = (item: SearchResult) => {
    if (item.type === "post") {
      router.push(`/posts/${item.slug}`);
    } else if (item.type === "category") {
      router.push(`/posts?category=${item.id}`);
    } else if (item.type === "tag") {
      router.push(`/posts?tag=${item.id}`);
    }
    onClose();
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "post":
        return FileText;
      case "category":
      case "tag":
        return Tag;
      default:
        return Search;
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center pt-[10vh]"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="bg-background border rounded-lg shadow-lg w-full max-w-2xl mx-4 overflow-hidden">
        {/* Search Input */}
        <div className="flex items-center border-b px-4">
          <Search className="h-4 w-4 text-muted-foreground mr-3" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search posts, categories, tags..."
            className="flex-1 bg-transparent py-4 text-sm outline-none placeholder:text-muted-foreground"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <div className="flex items-center gap-2">
            {isLoading && (
              <div className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full"></div>
            )}
            <kbd className="hidden sm:inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
              ESC
            </kbd>
          </div>
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto">
          {query && results.length === 0 && !isLoading ? (
            <div className="px-4 py-8 text-center text-sm text-muted-foreground">
              <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No results found for "{query}"</p>
              <p className="mt-1">
                Press <kbd className="bg-muted px-1 rounded text-xs">Enter</kbd>{" "}
                to search all posts
              </p>
            </div>
          ) : results.length > 0 ? (
            <div className="p-2">
              {/* Results count */}
              <div className="px-3 py-2 text-xs text-muted-foreground border-b mb-2">
                {results.length} result{results.length !== 1 ? "s" : ""} for "
                {query}"
              </div>

              {results.map((item, index) => {
                const Icon = getIcon(item.type);
                return (
                  <button
                    key={`${item.type}-${item.id}`}
                    className={cn(
                      "w-full flex items-start gap-3 px-3 py-3 text-left text-sm rounded-md transition-colors",
                      index === selectedIndex
                        ? "bg-accent text-accent-foreground"
                        : "hover:bg-accent/50"
                    )}
                    onClick={() => handleSelect(item)}
                  >
                    <Icon className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate mb-1">
                        {item.title}
                      </div>
                      {item.excerpt && (
                        <div className="text-xs text-muted-foreground line-clamp-2 mb-1">
                          {item.excerpt}
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="capitalize">{item.type}</span>
                        {item.date && (
                          <>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {new Date(item.date).toLocaleDateString()}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="px-4 py-8 text-center text-sm text-muted-foreground">
              <Search className="h-8 w-8 mx-auto mb-4 opacity-50" />
              <p className="mb-2">Start typing to search...</p>
              <div className="space-y-3">
                <div className="flex justify-center gap-6 text-xs">
                  <span className="flex items-center gap-1">
                    <FileText className="h-3 w-3" />
                    Posts
                  </span>
                  <span className="flex items-center gap-1">
                    <Tag className="h-3 w-3" />
                    Categories
                  </span>
                  <span className="flex items-center gap-1">
                    <Tag className="h-3 w-3" />
                    Tags
                  </span>
                </div>
                <div className="text-xs opacity-75">
                  Use arrow keys to navigate, Enter to select
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
