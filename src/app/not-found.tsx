import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-x grid min-h-[60vh] place-items-center py-24 text-center">
      <div>
        <p className="font-display text-7xl font-extrabold text-brand">404</p>
        <h1 className="mt-4 text-3xl font-bold">This page does not exist</h1>
        <p className="mt-3 text-steel">The address may be old or mistyped.</p>
        <Link href="/" className="mt-8 inline-block rounded-full bg-brand px-6 py-3.5 font-semibold text-white">Go to the home page</Link>
      </div>
    </section>
  );
}
