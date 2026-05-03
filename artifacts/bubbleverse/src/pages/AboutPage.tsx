import { Navbar } from "@/components/Navbar";

export default function AboutPage() {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#041128]">
      <Navbar />
      <main className="flex-1 p-6 mt-16 max-w-2xl mx-auto w-full">
        <h1 className="text-2xl font-bold mb-6">About Bubbleverse</h1>
      </main>
    </div>
  );
}