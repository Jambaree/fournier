import type { Metadata } from "next";
import GravityFormBlock from "@/components/gravity-form/GravityFormBlock";
import { getAppraisalService } from "@/lib/appraisal-services";

export const metadata: Metadata = {
  title: "Request an Appraisal | Fournier Auto Group",
  robots: { index: false, follow: true },
};

type Props = {
  searchParams: Promise<{ service?: string | string[] }>;
};

export default async function RequestAppraisalPage({ searchParams }: Props) {
  const { service } = await searchParams;
  const selectedService = getAppraisalService(service)?.key;
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-10 sm:py-12">
      <h1 className="text-3xl font-bold leading-tight text-slate-900 sm:text-4xl">Request an appraisal</h1>
      <p className="mb-8 mt-4 text-base leading-7 text-slate-600">
        Choose or confirm your service below, then tell us about your vehicle.
        You can change the selection before submitting.
      </p>
      <GravityFormBlock formId={6} selectedService={selectedService} />
    </main>
  );
}
