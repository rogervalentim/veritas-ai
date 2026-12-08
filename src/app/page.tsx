import Link from "next/link";

// shortcut: placeholder home; the SSG marketing page (SPEC 3.4) replaces it in a later stage
export default function Home() {
  return (
    <main className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-3xl font-semibold tracking-[-0.015em]">Veritas AI</h1>
      <p className="max-w-md text-label-secondary">
        Execute agentes, acompanhe o raciocínio etapa por etapa e aprove ações críticas antes
        que aconteçam.
      </p>
      <Link
        href="/console"
        className="rounded-control bg-apple-blue px-4 py-2 text-sm font-medium text-white hover:bg-apple-blue/90"
      >
        Abrir console
      </Link>
    </main>
  );
}
