import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import {
  bulkCreateMasterData,
  createMasterData,
  deleteMasterData,
  ensureMasterDataDefaults,
  isMasterType,
  listMasterData,
  updateMasterData,
} from "@/lib/services/masterDataService";

export const runtime = "nodejs";

async function authorize() {
  const result = await authorizeAdminPermission("academics");
  if ("status" in result)
    return NextResponse.json(
      { error: result.error },
      { status: result.status },
    );
  return null;
}

async function bodyOf(request: NextRequest) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

function respondError(error: unknown) {
  const message =
    error instanceof Error ? error.message : "Master data request failed.";
  return NextResponse.json(
    { error: message },
    { status: /in use|already exists/i.test(message) ? 409 : 400 },
  );
}

export async function GET(request: NextRequest) {
  const denied = await authorize();
  if (denied) return denied;
  const type = request.nextUrl.searchParams.get("type");
  if (!type || !isMasterType(type))
    return NextResponse.json(
      { error: "Choose a valid master data type." },
      { status: 400 },
    );
  try {
    await ensureMasterDataDefaults();
    const items = await listMasterData(type);
    return NextResponse.json(
      { items },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return respondError(error);
  }
}

export async function POST(request: NextRequest) {
  const denied = await authorize();
  if (denied) return denied;
  const body = await bodyOf(request);
  const parsed = z
    .object({
      type: z.string().refine(isMasterType),
      action: z.enum(["create", "bulk"]).default("create"),
      data: z.unknown().optional(),
      items: z.array(z.unknown()).max(500).optional(),
    })
    .safeParse(body);
  if (!parsed.success)
    return NextResponse.json(
      { error: "Choose a valid master data type and item." },
      { status: 400 },
    );
  try {
    if (parsed.data.action === "bulk") {
      const results = await bulkCreateMasterData(
        parsed.data.type,
        parsed.data.items || [],
      );
      revalidateTag("master-data");
      return NextResponse.json({ results });
    }
    if (parsed.data.data === undefined)
      return NextResponse.json(
        { error: "Enter an item to add." },
        { status: 400 },
      );
    const id = await createMasterData(parsed.data.type, parsed.data.data);
    revalidateTag("master-data");
    return NextResponse.json({ id }, { status: 201 });
  } catch (error) {
    return respondError(error);
  }
}

export async function PATCH(request: NextRequest) {
  const denied = await authorize();
  if (denied) return denied;
  const body = await bodyOf(request);
  const parsed = z
    .object({
      type: z.string().refine(isMasterType),
      id: z.string().min(1),
      data: z.unknown(),
    })
    .safeParse(body);
  if (!parsed.success)
    return NextResponse.json(
      { error: "Choose an item to update." },
      { status: 400 },
    );
  try {
    await updateMasterData(parsed.data.type, parsed.data.id, parsed.data.data);
    revalidateTag("master-data");
    return NextResponse.json({ updated: true });
  } catch (error) {
    return respondError(error);
  }
}

export async function DELETE(request: NextRequest) {
  const denied = await authorize();
  if (denied) return denied;
  const parsed = z
    .object({ type: z.string().refine(isMasterType), id: z.string().min(1) })
    .safeParse(await bodyOf(request));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Choose an item to delete." },
      { status: 400 },
    );
  try {
    await deleteMasterData(parsed.data.type, parsed.data.id);
    revalidateTag("master-data");
    return NextResponse.json({ deleted: true });
  } catch (error) {
    return respondError(error);
  }
}
