"use client";

import { useLayoutEffect, useState } from "react";

/**
 * State that resets when the page is hidden.
 *
 * With Cache Components, Next.js keeps visited pages mounted inside React <Activity>
 * and only hides them. Menus, modals and drawers should not still be open when the
 * user navigates back, so this resets the value in a layout-effect cleanup, which
 * runs when Activity hides the page.
 */
export function useTransientState<T>(initial: T) {
  const [value, setValue] = useState<T>(initial);

  useLayoutEffect(() => {
    return () => setValue(initial);
    // `initial` is intentionally captured once, like useState's initial value.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return [value, setValue] as const;
}
