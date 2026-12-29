"use client";

import { ToolSearch } from "@/components/search/tool-search";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

/** Search on top of any page: a full screen on phones, a panel elsewhere. */
export function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        aria-describedby={undefined}
        className="inset-0 flex h-dvh w-full max-w-none translate-x-0 translate-y-0 flex-col rounded-none p-0 md:inset-x-0 md:top-24 md:bottom-auto md:mx-auto md:h-auto md:max-h-[calc(100dvh-8rem)] md:max-w-180 md:rounded-panel"
      >
        <DialogTitle className="sr-only">Search tools</DialogTitle>
        <ToolSearch variant="dialog" onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}
