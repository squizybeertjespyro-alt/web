import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCalamariTypeId } from "@/lib/calamari";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const productId = searchParams.get("productId");
  const optionName = searchParams.get("optionName");

  if (!productId || !optionName) {
    return NextResponse.json({ error: "Missing params" }, { status: 400 });
  }

  // Calamari products generate keys on demand, so they are always in stock.
  if (getCalamariTypeId(productId, optionName)) {
    return NextResponse.json({ inStock: true, count: 999 });
  }

  const count = await prisma.licenseKey.count({
    where: { productId, optionName, used: false },
  });

  return NextResponse.json({ inStock: count > 0, count });
}