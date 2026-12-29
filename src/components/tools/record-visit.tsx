"use client";

import { useEffect } from "react";

import { recordRecentTool } from "@/lib/recent-tools";

/** Adds the open tool to "Recently used" in this browser. */
export function RecordVisit({ id }: { id: string }) {
  useEffect(() => recordRecentTool(id), [id]);
  return null;
}
