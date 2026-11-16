"use client";

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AttachmentState = "idle" | "uploading" | "processing" | "error" | "done";
type AttachmentSize = "default" | "sm" | "xs";
type AttachmentOrientation = "horizontal" | "vertical";

const AttachmentContext = React.createContext({ state: "done" as AttachmentState, size: "default" as AttachmentSize, orientation: "horizontal" as AttachmentOrientation });

function Attachment({
  state = "done",
  size = "default",
  orientation = "horizontal",
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & { state?: AttachmentState; size?: AttachmentSize; orientation?: AttachmentOrientation }) {
  return (
    <AttachmentContext.Provider value={{ state, size, orientation }}>
      <div
        data-slot="attachment"
        data-state={state}
        data-size={size}
        data-orientation={orientation}
        className={cn(
          "group/attachment relative flex min-w-0 items-center gap-3 rounded-xl border border-border bg-background text-foreground shadow-sm",
          "data-[size=default]:min-h-16 data-[size=default]:p-3 data-[size=sm]:min-h-12 data-[size=sm]:gap-2 data-[size=sm]:p-2 data-[size=xs]:min-h-9 data-[size=xs]:gap-2 data-[size=xs]:rounded-lg data-[size=xs]:p-1.5",
          "data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
          "data-[state=error]:border-destructive/50 data-[state=error]:bg-destructive/5",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </AttachmentContext.Provider>
  );
}

function AttachmentMedia({ variant = "icon", className, children, ...props }: React.ComponentProps<"div"> & { variant?: "icon" | "image" }) {
  const { size } = React.useContext(AttachmentContext);
  return (
    <div
      data-slot="attachment-media"
      data-variant={variant}
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted text-muted-foreground",
        size === "default" ? "size-10" : size === "sm" ? "size-8" : "size-6 rounded-md",
        "[&>svg]:size-5 [&>svg]:shrink-0 data-[variant=image]:bg-transparent data-[variant=image]:object-cover data-[variant=image]:[&>img]:h-full data-[variant=image]:[&>img]:w-full data-[variant=image]:[&>img]:object-cover",
        className,
      )}
      {...props}
    >
      {children ?? <FileText aria-hidden="true" />}
    </div>
  );
}

function AttachmentContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="attachment-content" className={cn("flex min-w-0 flex-1 flex-col gap-0.5", className)} {...props} />;
}

function AttachmentTitle({ className, ...props }: React.ComponentProps<"div">) {
  const { state } = React.useContext(AttachmentContext);
  return <div data-slot="attachment-title" data-uploading={state === "uploading" || state === "processing" || undefined} className={cn("truncate text-sm font-semibold leading-5 data-[uploading=true]:animate-pulse", className)} {...props} />;
}

function AttachmentDescription({ className, ...props }: React.ComponentProps<"div">) {
  const { state } = React.useContext(AttachmentContext);
  return <div data-slot="attachment-description" className={cn("truncate text-xs text-muted-foreground", state === "error" && "text-destructive", className)} {...props} />;
}

function AttachmentActions({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="attachment-actions" className={cn("relative z-10 ml-auto flex shrink-0 items-center gap-1", className)} {...props} />;
}

function AttachmentAction({ className, variant = "ghost", size = "icon-xs", ...props }: React.ComponentProps<typeof Button>) {
  return <Button data-slot="attachment-action" type="button" variant={variant} size={size} className={cn("text-muted-foreground", className)} {...props} />;
}

function AttachmentTrigger({ className, render, ...props }: useRender.ComponentProps<"button">) {
  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">({
      type: "button",
      className: cn("absolute inset-0 z-0 cursor-pointer rounded-[inherit] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", className),
    }, props),
    render,
  });
}

function AttachmentGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="attachment-group" className={cn("relative flex snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain pb-1 [mask-image:linear-gradient(to_right,#000_calc(100%-1.5rem),transparent)]", className)} {...props} />;
}

export { Attachment, AttachmentAction, AttachmentActions, AttachmentContent, AttachmentDescription, AttachmentGroup, AttachmentMedia, AttachmentTitle, AttachmentTrigger };
