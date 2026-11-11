import { NextRequest } from "next/server";
import {
  cbseDELETE,
  cbseGET,
  cbsePATCH,
  cbsePOST,
} from "@/features/cbse-curriculum/api";

export const runtime = "nodejs";

export const GET = (request: NextRequest) => cbseGET("syllabus", request);
export const POST = (request: NextRequest) => cbsePOST("syllabus", request);
export const PATCH = (request: NextRequest) => cbsePATCH("syllabus", request);
export const DELETE = (request: NextRequest) => cbseDELETE("syllabus", request);
