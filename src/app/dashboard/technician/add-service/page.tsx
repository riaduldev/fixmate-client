import PageHeader from "@/components/dashboard/PageHeader";
import AddServiceForm from "@/components/technician/AddServiceForm";

export default function AddServicePage() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <PageHeader
        title="Add a Service"
        description="List a repair you can do. Approved services appear on the public services page."
      />
      <AddServiceForm />
    </div>
  );
}
