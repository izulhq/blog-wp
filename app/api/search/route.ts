import { NextRequest, NextResponse } from "next/server";
import { getAllPosts, searchCategories, searchTags } from "@/lib/wordpress";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q");

  if (!query) {
    return NextResponse.json(
      { error: "Query parameter is required" },
      { status: 400 }
    );
  }

  try {
    // Search all content types in parallel
    const [posts, categories, tags] = await Promise.all([
      getAllPosts({ search: query }).catch(() => []),
      searchCategories(query).catch(() => []),
      searchTags(query).catch(() => []),
    ]);

    // Transform and limit results
    const results = {
      posts: posts.slice(0, 6).map((post) => ({
        id: post.id,
        title: post.title.rendered,
        type: "post",
        excerpt:
          post.excerpt.rendered
            .replace(/<[^>]*>/g, "")
            .replace(/\s+/g, " ")
            .trim()
            .substring(0, 120) +
          (post.excerpt.rendered.length > 120 ? "..." : ""),
        date: post.date,
        slug: post.slug,
      })),
      categories: categories.slice(0, 3).map((category) => ({
        id: category.id,
        title: category.name,
        type: "category",
        name: category.name,
      })),
      tags: tags.slice(0, 3).map((tag) => ({
        id: tag.id,
        title: tag.name,
        type: "tag",
        name: tag.name,
      })),
    };

    // Combine all results with posts first
    const allResults = [
      ...results.posts,
      ...results.categories,
      ...results.tags,
    ];

    return NextResponse.json({
      results: allResults,
      query,
      total: allResults.length,
    });
  } catch (error) {
    console.error("Search API error:", error);
    return NextResponse.json(
      { error: "Failed to perform search" },
      { status: 500 }
    );
  }
}
