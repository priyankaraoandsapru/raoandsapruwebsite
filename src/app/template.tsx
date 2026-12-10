import { ViewTransition, type ReactNode } from "react";

// A template re-mounts on every navigation, so this one wrapper gives every page an exit/enter view transition
// (CSS in globals.css). Browsers without the View Transitions API simply navigate normally.
export default function Template({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      {children}
    </ViewTransition>
  );
}
