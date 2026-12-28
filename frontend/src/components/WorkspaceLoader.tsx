"use client";

import dynamic from "next/dynamic";

// The workspace starts from data saved in the browser, so it cannot render on the server.
const Workspace = dynamic(() => import("./Workspace"), {
  ssr: false,
  loading: () => <p className="p-8 text-muted">Loading…</p>,
});

export default function WorkspaceLoader() {
  return <Workspace />;
}
