"use client";

import { Tabs } from "radix-ui";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/shared/components/ui/resizable";
import { segmentedItem, segmentedTrack } from "@/shared/components/ui/segmented-control";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { cn } from "@/shared/lib/utils";
import { useMockPlayback } from "../useMockPlayback";
import { Inspector } from "./Inspector";
import { SessionSidebar } from "./SessionSidebar";
import { Timeline } from "./Timeline";
import { Toolbar } from "./Toolbar";

const handle = "bg-separator hover:bg-apple-blue/60 data-[separator=active]:bg-apple-blue";

export function ConsoleShell() {
  useMockPlayback();
  const desktop = useMediaQuery("(min-width: 1024px)");

  return (
    <div className="flex h-dvh flex-col bg-canvas">
      <Toolbar />
      {desktop ? (
        <ResizablePanelGroup orientation="horizontal" className="min-h-0 flex-1">
          <ResizablePanel
            defaultSize={240}
            minSize={200}
            maxSize={320}
            groupResizeBehavior="preserve-pixel-size"
          >
            <SessionSidebar />
          </ResizablePanel>
          <ResizableHandle className={handle} aria-label="Redimensionar histórico" />
          <ResizablePanel minSize={420}>
            <Timeline />
          </ResizablePanel>
          <ResizableHandle className={handle} aria-label="Redimensionar inspetor" />
          <ResizablePanel
            defaultSize={340}
            minSize={280}
            maxSize={480}
            groupResizeBehavior="preserve-pixel-size"
          >
            <Inspector />
          </ResizablePanel>
        </ResizablePanelGroup>
      ) : (
        <Tabs.Root defaultValue="timeline" className="flex min-h-0 flex-1 flex-col">
          <div className="border-b border-separator px-3 py-2">
            <Tabs.List aria-label="Painéis do console" className={cn(segmentedTrack, "flex w-full")}>
              <Tabs.Trigger value="sessions" className={cn(segmentedItem, "flex-1")}>Sessões</Tabs.Trigger>
              <Tabs.Trigger value="timeline" className={cn(segmentedItem, "flex-1")}>Timeline</Tabs.Trigger>
              <Tabs.Trigger value="inspector" className={cn(segmentedItem, "flex-1")}>Inspetor</Tabs.Trigger>
            </Tabs.List>
          </div>
          <Tabs.Content value="sessions" className="min-h-0 flex-1"><SessionSidebar /></Tabs.Content>
          <Tabs.Content value="timeline" className="min-h-0 flex-1"><Timeline /></Tabs.Content>
          <Tabs.Content value="inspector" className="min-h-0 flex-1"><Inspector /></Tabs.Content>
        </Tabs.Root>
      )}
    </div>
  );
}
