import Link from "next/link";
import { ScanFlow } from "@/components/ScanFlow";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 p-4 pb-8">
      <header className="flex items-baseline justify-between">
        <h1 className="text-2xl font-bold">Flip ou pas</h1>
        <Link href="/confidentialite" className="text-xs text-neutral-500 underline">
          Confidentialité
        </Link>
      </header>
      <ScanFlow />
    </main>
  );
}
