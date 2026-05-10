import { FC, ReactNode } from "react";

// SolanaProvider previously wrapped the app with wallet-adapter context.
// No longer needed — wallet lookup is address-based via Helius DAS API.
// Kept as a pass-through stub so any lingering imports don't break.
export const SolanaProvider: FC<{ children: ReactNode }> = ({ children }) => {
  return <>{children}</>;
};
