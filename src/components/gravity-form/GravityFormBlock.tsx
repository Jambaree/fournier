import { getInitialIntakeValues, type AppraisalServiceKey } from "@/lib/appraisal-services";
import { isIntakeAcceptingSubmissions } from "@/lib/intake-readiness";
import { getForm, type GravityForm } from "@/lib/gravity-forms";
import GravityFormClient from "./GravityFormClient";

type Props = {
  formId: number;
  heading?: string;
  compact?: boolean;
  selectedService?: AppraisalServiceKey;
};

export default async function GravityFormBlock({ formId, heading, compact, selectedService }: Props) {
  const definition = await getForm(formId);
  // Notification routing and confirmation configuration belong on the server.
  const form: GravityForm = {
    id: definition.id,
    title: definition.title,
    description: definition.description,
    fields: definition.fields,
    button: definition.button,
    confirmations: {},
  };
  const acceptingSubmissions = isIntakeAcceptingSubmissions(formId);
  const initialValues = getInitialIntakeValues(form, selectedService);

  if (compact) {
    return <GravityFormClient key={selectedService || "unselected"} form={form} heading={heading} acceptingSubmissions={acceptingSubmissions} initialValues={initialValues} totalLossEnquiry={form.id === 8 && selectedService === "total-loss"} />;
  }

  return (
    <div className="w-full">
      <GravityFormClient key={selectedService || "unselected"} form={form} heading={heading} acceptingSubmissions={acceptingSubmissions} initialValues={initialValues} totalLossEnquiry={form.id === 8 && selectedService === "total-loss"} />
    </div>
  );
}
