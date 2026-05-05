import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-stone-50 px-4">
      <div className="w-full max-w-2xl text-center">
        <div className="mb-6 text-6xl">🪵</div>
        <h1 className="mb-3 text-4xl font-bold tracking-tight text-stone-900">
          Bespoke Carpentry &amp; Design
        </h1>
        <p className="mb-10 text-lg text-stone-500">
          Custom carpentry and design/build projects, crafted to your vision.
        </p>
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <Link
            href="/intake"
            className="inline-flex h-12 items-center justify-center rounded-md bg-amber-700 px-8 text-base font-medium text-white transition hover:bg-amber-800"
          >
            Start a Project
          </Link>
          <Link
            href="/admin"
            className="inline-flex h-12 items-center justify-center rounded-md border border-stone-300 bg-white px-8 text-base font-medium text-stone-700 transition hover:bg-stone-50"
          >
            Admin Login
          </Link>
        </div>
      </div>
    </main>
  );
}
