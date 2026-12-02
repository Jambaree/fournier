// Enable only after private storage, upload transport and the complete intake flow are verified.
export function isIntakeAcceptingSubmissions(formId: number): boolean {
  return formId !== 6 || process.env.APPRAISAL_INTAKE_ENABLED === "true";
}
