// TODO: fetch and show the real service details for this id.
export default async function ServiceDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">
        Service details
      </h1>
      <p className="mt-3 text-slate-500">
        Showing details for service <span className="font-medium text-slate-700">{id}</span> — this
        page is under construction.
      </p>
    </main>
  );
}
