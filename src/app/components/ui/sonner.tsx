"use client";

import React from "react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

/**
 * Wrapper around the `sonner` toaster component.
 *
 * The previous implementation attempted to integrate with the
 * `next-themes` library to automatically pull the current theme. However,
 * this project is not using `next-themes` and therefore the hook was
 * always returning an undefined context which caused runtime errors.
 *
 * This wrapper simply forwards all props to the underlying `sonner`
 * component. Any caller may specify the `theme` prop directly (e.g.
 * `theme="dark"`) and it will be respected. Additional CSS variables
 * required by the component are also passed through via the `style` prop.
 */
const Toaster: React.FC<ToasterProps> = (props) => {
  return (
    <Sonner
      className="toaster group"
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
        } as React.CSSProperties
      }
      {...props}
    />
  );
};

export { Toaster };
