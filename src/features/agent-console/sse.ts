import { agentEventSchema, type AgentEvent } from "@/shared/schemas/api";

/**
 * Incremental SSE parser: feed raw text chunks as they arrive (frames may be split anywhere),
 * get Zod-validated events. Malformed frames are reported and skipped, not fatal.
 */
export function createSSEParser(
  onEvent: (event: AgentEvent) => void,
  onInvalid: (frame: string) => void = () => {},
) {
  let buffer = "";
  return (chunk: string) => {
    buffer += chunk;
    const frames = buffer.split(/\r\n\r\n|\n\n|\r\r/);
    buffer = frames.pop() ?? "";
    for (const frame of frames) {
      const data = frame
        .split(/\r\n|\n|\r/)
        .filter((line) => line.startsWith("data:"))
        .map((line) => line.slice(5).replace(/^ /, ""))
        .join("\n");
      if (!data) continue; // comment or keep-alive frame
      let json: unknown;
      try {
        json = JSON.parse(data);
      } catch {
        onInvalid(frame);
        continue;
      }
      const parsed = agentEventSchema.safeParse(json);
      if (parsed.success) onEvent(parsed.data);
      else onInvalid(frame);
    }
  };
}
