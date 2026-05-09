import { Buffer } from "buffer";
if (!("Buffer" in globalThis)) {
  (globalThis as unknown as Record<string, unknown>).Buffer = Buffer;
}

import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import "@solana/wallet-adapter-react-ui/styles.css";

createRoot(document.getElementById("root")!).render(<App />);
