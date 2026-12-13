import { Suspense } from "react";
import WeddingRoot from "@/components/wedding/WeddingRoot";

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-svh w-full items-center justify-center bg-[#d9e7f8]">
          <p className="font-script text-3xl text-[#1d3461]">
            Maestro &amp; Farida
          </p>
        </div>
      }
    >
      <WeddingRoot />
    </Suspense>
  );
}
