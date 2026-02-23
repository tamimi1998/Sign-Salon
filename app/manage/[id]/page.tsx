import { ManageBookingClient } from "@/components/ManageBookingClient";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ token?: string }>;
};

export default async function ManageBookingPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { token } = await searchParams;

  if (!token) {
    return (
      <main className="manage-page">
        <p>Missing manage token.</p>
      </main>
    );
  }

  return <ManageBookingClient bookingId={id} token={token} />;
}
