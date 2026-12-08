import type { Metadata } from "next";
import { ConsoleShell } from "@/features/agent-console/components/ConsoleShell";

export const metadata: Metadata = { title: "Console" };

export default function ConsolePage() {
  return <ConsoleShell />;
}
