"use client";

import { BookOpenText, Globe, Sparkles } from "lucide-react";

const ROUTES = {
  index: {
    label: "Indexed documents",
    detail: "Answered from your uploaded documents",
    icon: BookOpenText,
    className: "bg-route-index/10 text-route-index border-route-index/30",
  },
  search: {
    label: "Web search",
    detail: "Answered using a live web search",
    icon: Globe,
    className: "bg-route-search/10 text-route-search border-route-search/30",
  },
  general: {
    label: "General knowledge",
    detail: "Answered from the model's own knowledge",
    icon: Sparkles,
    className: "bg-route-general/10 text-route-general border-route-general/30",
  },
};

export default function RouteBadge({ route }) {
  const config = ROUTES[route] || ROUTES.general;
  const Icon = config.icon;
  return (
    <span
      title={config.detail}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${config.className}`}
    >
      <Icon size={12} />
      {config.label}
    </span>
  );
}
