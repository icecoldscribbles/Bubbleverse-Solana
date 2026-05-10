import { useEffect } from "react";
import { useLocation } from "wouter";
import { useStore } from "@/store/useStore";

export default function PortfolioPage() {
  const [, navigate] = useLocation();
  const { searchedWalletAddress, bumpWalletInputFocus, setAppMode } = useStore();

  useEffect(() => {
    if (searchedWalletAddress) {
      setAppMode("portfolio");
    } else {
      bumpWalletInputFocus();
    }
    navigate("/app");
  }, [searchedWalletAddress, setAppMode, bumpWalletInputFocus, navigate]);

  return null;
}
