import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// Force dynamic rendering - disable caching
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const category = searchParams.get("category");

    const where = category ? { category } : {};

    const resources = await db.learningResource.findMany({
      where,
      include: {
        notes: {
          orderBy: {
            createdAt: "desc",
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(resources);
  } catch (error) {
    console.error("Error fetching learning resources:", error);
    return NextResponse.json(
      { error: "Failed to fetch learning resources" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, description, content, fileUrl, fileType, category, tags } =
      body;

    if (!title) {
      return NextResponse.json(
        { error: "Title is required" },
        { status: 400 }
      );
    }

    const resource = await db.learningResource.create({
      data: {
        title,
        description,
        content,
        fileUrl,
        fileType,
        category,
        tags,
      },
    });

    return NextResponse.json(resource, { status: 201 });
  } catch (error) {
    console.error("Error creating learning resource:", error);
    return NextResponse.json(
      { error: "Failed to create learning resource" },
      { status: 500 }
    );
  }
}
