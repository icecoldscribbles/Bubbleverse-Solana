import { useEffect } from "react";
import { useLocation } from "wouter";
import { useStore } from "@/store/useStore";

export default function PortfolioPage() {
  const [, navigate] = useLocation();
  const { walletAddress, setWalletModalOpen, setAppMode } = useStore();

  useEffect(() => {
    if (walletAddress) {
      setAppMode("portfolio");
      navigate("/app");
    } else {
      setWalletModalOpen(true);
      navigate("/app");
    }
  }, [walletAddress, setAppMode, setWalletModalOpen, navigate]);

  return null;
}
