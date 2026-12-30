"use client";

import { useState } from "react";

/** Local copy of server data that can be edited, and is replaced when the page loads newer data. */
export function useServerState<T>(fromServer: T) {
  const [seen, setSeen] = useState(fromServer);
  const [value, setValue] = useState(fromServer);
  if (seen !== fromServer) {
    setSeen(fromServer);
    setValue(fromServer);
  }
  return [value, setValue] as const;
}
