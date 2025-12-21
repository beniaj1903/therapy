import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { title, description, content, fileUrl, fileType, category, tags } =
      body;

    if (!title) {
      return NextResponse.json(
        { error: "Title is required" },
        { status: 400 }
      );
    }

    const resource = await db.learningResource.update({
      where: { id },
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

    return NextResponse.json(resource);
  } catch (error) {
    console.error("Error updating learning resource:", error);
    return NextResponse.json(
      { error: "Failed to update learning resource" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await db.learningResource.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting learning resource:", error);
    return NextResponse.json(
      { error: "Failed to delete learning resource" },
      { status: 500 }
    );
  }
}
