import dynamic from "next/dynamic";
import { ComponentType } from "react";
import { TemplateData } from "@/lib/templates";

export const templatesMap: Record<
  string,
  ComponentType<{ data: TemplateData; isPreview?: boolean }>
> = {
  "sage-classic": dynamic(() => import("./sage-classic/Template")),
  "pista-classic": dynamic(() => import("./sage-classic/Template")),
  "mint-classic": dynamic(() => import("./sage-classic/Template")),
  "emerald-classic": dynamic(() => import("./sage-classic/Template")),
  "lavender-classic": dynamic(() => import("./lavender-classic/Template")),
  "lilac-classic": dynamic(() => import("./lavender-classic/Template")),
  "purple-classic": dynamic(() => import("./lavender-classic/Template")),
  "wisteria-classic": dynamic(() => import("./lavender-classic/Template")),
  "rose-classic": dynamic(() => import("./rose-classic/Template")),
  "classic-rose": dynamic(() => import("./rose-classic/Template")),
  "swarna-rose": dynamic(() => import("./rose-classic/Template")),
  "blush-classic": dynamic(() => import("./rose-classic/Template")),
  "mayura-classic": dynamic(() => import("./mayura-classic/Template")),
  "peacock-classic": dynamic(() => import("./mayura-classic/Template")),
  "palace-garden": dynamic(() => import("./mayura-palace/Template")),
  "mayura-palace": dynamic(() => import("./mayura-palace/Template")),
  "royal-garden": dynamic(() => import("./mayura-palace/Template")),
  "mayura-mandapam": dynamic(() => import("./mayura-palace/Template")),
  "temple-invitation": dynamic(() => import("./temple-invitation/Template")),
};
