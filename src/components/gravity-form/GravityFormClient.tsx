"use client";

import { Fragment, useState, useRef, useEffect, useCallback, useId } from "react";
import Link from "next/link";
import VehicleVinLookup from "./VehicleVinLookup";
import VehicleDropdowns from "./VehicleDropdowns";
import PrivateDocumentUpload from "./PrivateDocumentUpload";
import { parseDocumentSession, parseDocumentLink, type DocumentUploadSession } from "@/lib/private-documents";
import { getVehicleFieldMap, getEnquiryVehicleFieldMap, ENQUIRY_VIN_FIELD, prepareEnquiryVehicleData } from "@/lib/vehicle-form-fields";
import { useForm, useWatch } from "react-hook-form";
import { trackSuccessfulIcbcEnquiry } from "@/lib/analytics";
import type { GravityForm, GravityFormField } from "@/lib/gravity-forms";

declare global {
  interface Window {
    grecaptcha: {
      ready: (cb: () => void) => void;
      execute: (siteKey: string, options: { action: string }) => Promise<string>;
    };
  }
}

const RECAPTCHA_SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "";

type Props = {
  form: GravityForm;
  heading?: string;
  acceptingSubmissions?: boolean;
  initialValues?: Record<string, string>;
  totalLossEnquiry?: boolean;
};

export default function GravityFormClient({ form, heading, acceptingSubmissions = true, initialValues, totalLossEnquiry = false }: Props) {
  const [submitted, setSubmitted] = useState(false);
  const [reviewPreference, setReviewPreference] = useState("");
  const preferenceId = useId();
  const deadlineId = useId();
  const [responseDeadline, setResponseDeadline] = useState("");
  const [showIcbcNextSteps, setShowIcbcNextSteps] = useState(false);
  const vehicleLookupId = useId();
  useEffect(() => {
    if (!totalLossEnquiry) return;
    const selectReview = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>("a[data-review-preference]");
      const preference = link?.dataset.reviewPreference;
      if (preference && ["File review", "Written opinion & comparables", "Formal appraisal report"].includes(preference)) {
        setReviewPreference(preference);
      }
    };
    document.addEventListener("click", selectReview);
    return () => document.removeEventListener("click", selectReview);
  }, [totalLossEnquiry]);
  const [confirmationMessage, setConfirmationMessage] = useState("");
  const [uploadSession, setUploadSession] = useState<DocumentUploadSession | null>(null);
  const [uploadUnavailable, setUploadUnavailable] = useState(false);
  const [error, setError] = useState("");
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({});
  const fileInputsRef = useRef<Map<string, FileList | null>>(new Map());
  const recaptchaReady = useRef(false);
  const optionalVehicleRef = useRef<HTMLDetailsElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const confirmationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!totalLossEnquiry) return;
    let frame = 0;
    const resume = () => {
      if (!new URLSearchParams(location.hash.slice(1)).has("documents")) return;
      const session = parseDocumentLink(location.hash);
      // Remove the grant from the address bar before loading optional third-party scripts.
      history.replaceState(null, "", location.pathname + location.search + "#request-write-off-review");
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        setUploadSession(session);
        setSubmitted(true);
        setShowIcbcNextSteps(!!session);
        setUploadUnavailable(false);
        setConfirmationMessage(session
          ? "<p>Your enquiry is already saved. You can add supporting documents below.</p>"
          : "<p>This document upload link is invalid or has expired. Please reply to your enquiry email or call 778-908-2804 for a new link. You do not need to submit another enquiry.</p>");
      });
    };
    resume();
    window.addEventListener("hashchange", resume);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("hashchange", resume); };
  }, [totalLossEnquiry]);

  useEffect(() => {
    if (Object.keys(serverErrors).length && optionalVehicleRef.current) optionalVehicleRef.current.open = true;
    if (error) feedbackRef.current?.focus();
  }, [error, serverErrors]);

  useEffect(() => {
    if (submitted) confirmationRef.current?.focus();
  }, [submitted]);

  const {
    register,
    control,
    getValues,
    setValue,
    setFocus,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: initialValues });
  const selectedService = useWatch({ control, name: "input_1" });
  const showReviewPreference = totalLossEnquiry && selectedService === initialValues?.input_1;

  // Load reCAPTCHA v3 script
  useEffect(() => {
    if (!RECAPTCHA_SITE_KEY || recaptchaReady.current) return;
    if (document.querySelector('script[src*="recaptcha/api.js"]')) {
      recaptchaReady.current = true;
      return;
    }
    const script = document.createElement("script");
    script.src = `https://www.google.com/recaptcha/api.js?render=${RECAPTCHA_SITE_KEY}`;
    script.async = true;
    document.head.appendChild(script);
    recaptchaReady.current = true;
  }, []);

  const getRecaptchaToken = useCallback((): Promise<string> => {
    if (!RECAPTCHA_SITE_KEY || !window.grecaptcha) return Promise.resolve("");
    return new Promise((resolve) => {
      const timeout = window.setTimeout(() => resolve(""), 12000);
      window.grecaptcha.ready(async () => {
        try {
          const token = await window.grecaptcha.execute(RECAPTCHA_SITE_KEY, { action: "form_submit" });
          window.clearTimeout(timeout);
          resolve(token);
        } catch {
          window.clearTimeout(timeout);
          resolve("");
        }
      });
    });
  }, []);

  const hasFileFields = form.fields.some((f) => f.type === "fileupload");

  const onSubmit = async (values: Record<string, string>) => {
    const data = totalLossEnquiry ? prepareEnquiryVehicleData(values) : { ...values };
    if (totalLossEnquiry && data.input_1 === initialValues?.input_1 && reviewPreference) {
      data.input_11 = `Review preference: ${reviewPreference}\n\n${data.input_11 || ""}`.trim();
    }
    if (totalLossEnquiry && form.id === 8 && data.input_1 === "ICBC Total Loss Offer Review" && responseDeadline) {
      data.input_11 = `ICBC response deadline supplied by customer: ${responseDeadline}\n\n${data.input_11 || ""}`.trim();
    }
    setError("");
    setServerErrors({});
    if (!acceptingSubmissions) {
      setError("This intake is a preview and is not accepting submissions yet.");
      return;
    }

    try {
      // Get reCAPTCHA token
      const recaptchaToken = await getRecaptchaToken();

      let result;

      if (hasFileFields && fileInputsRef.current.size > 0) {
        // Use FormData for file uploads
        const formData = new FormData();
        formData.append("formId", String(form.id));
        if (recaptchaToken) formData.append("recaptchaToken", recaptchaToken);

        // Add regular fields
        for (const [key, value] of Object.entries(data)) {
          if (value !== undefined && value !== null) {
            formData.append(key, String(value));
          }
        }

        // Add file fields
        for (const [fieldName, files] of fileInputsRef.current.entries()) {
          if (files) {
            for (let i = 0; i < files.length; i++) {
              formData.append(fieldName, files[i]);
            }
          }
        }

        const res = await fetch("/api/forms/submit", {
          method: "POST",
          body: formData,
          signal: AbortSignal.timeout(30000),
        });
        result = await res.json();
      } else {
        // Regular JSON submission
        const res = await fetch("/api/forms/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ formId: form.id, data, recaptchaToken }),
          signal: AbortSignal.timeout(30000),
        });
        result = await res.json();
      }

      if (result.is_valid === true) {
        trackSuccessfulIcbcEnquiry(form.id, data.input_1, result.is_valid);
        setShowIcbcNextSteps(totalLossEnquiry && form.id === 8 && data.input_1 === "ICBC Total Loss Offer Review");
        setUploadSession(parseDocumentSession(result.document_upload));
        setUploadUnavailable(result.document_upload_unavailable === true);
        setSubmitted(true);
        setConfirmationMessage(
          result.confirmation_message || "Thank you for your submission."
        );
      } else {
        if (result.validation_messages) {
          setServerErrors(result.validation_messages);
          const fieldCount = Object.keys(result.validation_messages).length;
          setError(`Please fix ${fieldCount} field${fieldCount > 1 ? "s" : ""} below and try again.`);
        } else {
          setError(result.message || "There was a problem submitting the form. Please try again.");
        }
      }
    } catch (err) {
      console.error("Form submission error:", err);
      setError("We could not confirm whether your enquiry was received. Please call before sending it again.");
    }
  };

  if (submitted) {
    return (
      <div>
      <div
        ref={confirmationRef}
        role="status"
        tabIndex={-1}
        className="relative mb-4 rounded-md bg-slate-900 p-7 text-base leading-7 text-white focus:outline-2 focus:outline-offset-4 focus:outline-sky-700 [&_a]:underline [&_a]:text-white"
        dangerouslySetInnerHTML={{ __html: confirmationMessage }}
      />
      {uploadSession && <PrivateDocumentUpload session={uploadSession} />}
      {uploadUnavailable && <p role="status" className="mt-4 rounded border border-slate-300 bg-white p-5 text-slate-900">Your enquiry is saved, but document uploads are temporarily unavailable. Please reply to your acknowledgement email or call 778-908-2804 for help sending documents. You do not need to submit another enquiry.</p>}
      {showIcbcNextSteps && <section aria-labelledby={`${preferenceId}-next-steps`} className="mt-6 rounded-md border border-sky-200 bg-white p-5 text-slate-900">
        <h3 id={`${preferenceId}-next-steps`} className="text-xl font-bold">What happens next</h3>
        {uploadSession && <p className="mt-2 font-semibold">Your reference: {uploadSession.reference}</p>}
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-base leading-7">
          <li>Look for our acknowledgement email. If it is missing, check your junk folder or contact us below.</li>
          <li>{uploadSession ? "Use the private upload form for your ICBC offer and valuation report. Documents are optional at this stage." : "Keep your ICBC offer and valuation report ready. Contact us for help arranging document submission."}</li>
          <li>We will review your enquiry and contact you to agree the next step, scope and fee before paid work begins.</li>
        </ol>
        <p className="mt-3 leading-7">Have an ICBC response deadline? Call <a href="tel:+17789082804" className="font-semibold underline">778-908-2804</a> if it is close. For updates or help, email <a href={`mailto:info@rfautogroup.com?subject=${encodeURIComponent(`ICBC total-loss enquiry${uploadSession ? ` — ${uploadSession.reference}` : ""}`)}`} className="break-words font-semibold underline">info@rfautogroup.com</a>{uploadSession ? ` and quote ${uploadSession.reference}.` : "."}</p>
      </section>}
      </div>
    );
  }

  const vehicleFields = getVehicleFieldMap(form.id, form.fields);
  const enquiryVehicleFields = totalLossEnquiry ? getEnquiryVehicleFieldMap(form.id, form.fields) : null;

  const visibleFields = form.fields.filter(
    (f) => f.visibility !== "hidden" && f.type !== "hidden" && f.type !== "captcha"
  );

  const optionalVehicleNames = new Set(enquiryVehicleFields ? Object.values(enquiryVehicleFields) : []);
  const optionalVehicleFields = showReviewPreference ? visibleFields.filter(field => !field.isRequired && (optionalVehicleNames.has(`input_${field.id}`) || /^mileage(?:\b|$)/i.test(field.label))) : [];
  const primaryFields = visibleFields.filter(field => !optionalVehicleFields.includes(field));
  const renderField = (field: GravityFormField) => {
    const name = `input_${field.id}`;
    const clientError = errors[name]?.message as string;
    const serverError = serverErrors[name];
    return (
      <Fragment key={field.id}>
        {showReviewPreference && String(field.id) === "11" && <div>
          <label htmlFor={deadlineId} className={labelClasses}>ICBC response deadline (optional)</label>
          <input id={deadlineId} name="icbc_response_deadline" type="date" value={responseDeadline} onChange={event => setResponseDeadline(event.target.value)} aria-describedby={`${deadlineId}-help`} className={inputClasses} />
          <p id={`${deadlineId}-help`} className="mt-2 text-sm leading-6 text-slate-600">If ICBC has given you a date to respond, include it here. If it is close, call <a href="tel:+17789082804" className="font-semibold underline">778-908-2804</a>.</p>
        </div>}
        {enquiryVehicleFields?.year === name && <div className="space-y-4 border-t border-slate-200 pt-5">
          <div>
            <label htmlFor={vehicleLookupId} className={labelClasses}>VIN or serial number (optional)</label>
            <input id={vehicleLookupId} type="text" {...register(ENQUIRY_VIN_FIELD)} autoCapitalize="characters" autoComplete="off" spellCheck={false} maxLength={50} className={inputClasses} aria-describedby={`${vehicleLookupId}-help`} />
            <p id={`${vehicleLookupId}-help`} className="mt-2 text-sm leading-6 text-slate-600">A VIN can help identify your vehicle. Leave this blank if it is not handy.</p>
          </div>
          <VehicleVinLookup fields={enquiryVehicleFields} control={control} getValues={getValues} setValue={setValue} setFocus={setFocus} disabled={isSubmitting} />
          <VehicleDropdowns fields={enquiryVehicleFields} control={control} listId={vehicleLookupId} />
        </div>}
        <FormField
          field={showReviewPreference && !field.isRequired && !/optional/i.test(field.label) ? { ...field, label: `${field.label} (optional)` } : field}
          listId={enquiryVehicleFields && name === enquiryVehicleFields.year ? `${vehicleLookupId}-year`
            : enquiryVehicleFields && name === enquiryVehicleFields.make ? `${vehicleLookupId}-make`
            : enquiryVehicleFields && name === enquiryVehicleFields.model ? `${vehicleLookupId}-model` : undefined}
          register={register}
          error={clientError || serverError}
          errors={errors}
          serverErrors={serverErrors}
          fileInputsRef={fileInputsRef}
          uploadsEnabled={acceptingSubmissions}
        />
        {vehicleFields?.vin === name && (
          <VehicleVinLookup
            fields={vehicleFields}
            control={control}
            getValues={getValues}
            setValue={setValue}
            setFocus={setFocus}
            disabled={isSubmitting}
          />
        )}
      </Fragment>
    );
  };

  return (
    <div className="w-full">
      {heading && (
        <h2 className="mb-6 text-2xl font-bold text-gray-900">{heading}</h2>
      )}

      {!acceptingSubmissions && (
        <p role="status" className="mb-6 rounded border border-slate-300 bg-slate-50 p-4 text-sm leading-6">
          Intake preview: submissions and document uploads are not enabled yet.
          For a current enquiry, please <Link href="/contact" className="underline">contact us</Link>.
        </p>
      )}
      <form noValidate aria-busy={isSubmitting} onSubmit={(event) => {
        void handleSubmit(onSubmit, () => {
        setServerErrors({});
        setError("Please complete the required fields and check your email address.");
        })(event);
      }} className="space-y-4">
        <p className="text-sm leading-6 text-slate-600">Fields marked <span aria-hidden="true">*</span><span className="sr-only">with an asterisk</span> are required. {form.id === 8 && " Vehicle details are optional for your first enquiry."}</p>
        {error && <div ref={feedbackRef} role="alert" tabIndex={-1} className="rounded-md border border-red-300 bg-red-50 p-4 text-base leading-6 text-red-900 focus:outline-2 focus:outline-offset-2 focus:outline-red-700">
          <p>{error}</p>
          <p className="mt-2">Your details are still here. If you cannot send the form, call <a href="tel:+17789082804" className="font-bold underline">778-908-2804</a>.</p>
        </div>}
        {primaryFields.map(renderField)}
        {showReviewPreference && <div>
          <label htmlFor={preferenceId} className={labelClasses}>Review preference (optional)</label>
          <select id={preferenceId} name="review_preference" className={inputClasses.replace("appearance-none", "appearance-auto")} value={reviewPreference} onChange={(event) => setReviewPreference(event.target.value)} aria-describedby={`${preferenceId}-help`}>
            <option value="">Help me choose</option>
            <option value="File review">File review</option>
            <option value="Written opinion & comparables">Written opinion</option>
            <option value="Formal appraisal report">Formal report</option>
          </select>
          {reviewPreference && <p role="status" className="mt-2 text-sm font-semibold leading-6 text-slate-800">{reviewPreference === "File review" ? "$150 plus tax" : reviewPreference === "Written opinion & comparables" ? "$250 plus tax" : "From $500 plus tax; final scope and quote agreed first."}</p>}
          <p id={`${preferenceId}-help`} className="mt-2 text-sm leading-6 text-slate-600">This is a preference, not a booking. We will agree the scope and fee with you before paid work begins.</p>
        </div>}
        {optionalVehicleFields.length > 0 && <details ref={optionalVehicleRef} className="rounded-lg border border-slate-300 p-4">
          <summary className="min-h-11 cursor-pointer font-bold leading-7 text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-700">Add vehicle details or look up a VIN (optional)</summary>
          <p className="mt-2 text-sm leading-6 text-slate-600">You can send your enquiry without these details. If you add a VIN, check and correct the vehicle information before sending.</p>
          <div className="mt-4 space-y-4">{optionalVehicleFields.map(renderField)}</div>
        </details>}

        <button
          type="submit"
          disabled={isSubmitting || !acceptingSubmissions}
          className="min-h-12 w-full rounded-md bg-slate-900 px-6 py-3 text-base font-bold text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-700 disabled:opacity-50 sm:w-auto"
        >
          {isSubmitting ? "Submitting..." : showReviewPreference ? "Send my ICBC enquiry" : form.button?.text || "Submit"}
        </button>
        {showReviewPreference && <p className="text-sm leading-6 text-slate-600">No payment is taken here. We will contact you to agree the scope and fee.</p>}
        {isSubmitting && <p role="status" className="text-sm text-slate-600">Sending your enquiry. Please keep this page open.</p>}
      </form>
    </div>
  );
}

const inputClasses = "relative h-[62px] w-full m-0 bg-transparent border border-slate-400 appearance-none rounded-md shadow-none outline-none px-5 py-4 focus:border-sky-700 focus:ring-2 focus:ring-sky-700 text-base";
const labelClasses = "block text-xs uppercase font-bold pb-[7px]";
const errorClasses = "mt-2 text-sm font-semibold leading-6 text-red-800";

function FormField({
  field,
  listId,
  register,
  error,
  errors,
  serverErrors,
  fileInputsRef,
  uploadsEnabled,
}: {
  field: GravityFormField;
  listId?: string;
  register: ReturnType<typeof useForm>["register"];
  error?: string;
  errors: ReturnType<typeof useForm>["formState"]["errors"];
  serverErrors: Record<string, string>;
  fileInputsRef: React.RefObject<Map<string, FileList | null>>;
  uploadsEnabled: boolean;
}) {
  const inputId = useId();
  const name = `input_${field.id}`;
  const label = <>{field.label}{field.isRequired && <span aria-hidden="true"> *</span>}</>;
  const inputAccessibility = {
    id: inputId,
    "aria-required": field.isRequired || undefined,
    "aria-invalid": !!error,
    "aria-describedby": [error ? `${inputId}-error` : "", field.description && ["textarea", "post_content", "text"].includes(field.type) ? `${inputId}-description` : ""].filter(Boolean).join(" ") || undefined,
  };
  const validation = field.isRequired ? { required: `${field.label} is required` } : {};

  switch (field.type) {
    // --- Name field (compound: first, last, etc.) ---
    case "name": {
      const visibleInputs = field.inputs?.filter((inp) => !inp.isHidden) || [];
      return (
        <div className="mb-[25px]">
          <p className={labelClasses}>{label}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {visibleInputs.map((inp) => {
              const subName = `input_${inp.id}`;
              const subError = errors[subName]?.message as string;
              return (
                <div key={inp.id}>
                  <input
                    type="text"
                    id={`${inputId}-${inp.id}`}
                    aria-label={`${field.label}: ${inp.label}`}
                    aria-required={field.isRequired || undefined}
                    aria-invalid={!!subError || !!serverErrors[subName]}
                    {...register(subName, field.isRequired ? { required: `${inp.label} is required` } : {})}
                    placeholder={inp.label}
                    className={inputClasses}
                    autoComplete={inp.autocompleteAttribute}
                  />
                  <label htmlFor={`${inputId}-${inp.id}`} className="text-xs text-gray-500 mt-1 block">{inp.label}</label>
                  {subError && <div className={errorClasses}>{subError}</div>}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // --- File upload ---
    case "fileupload": {
      const accept = field.allowedExtensions
        ? field.allowedExtensions.split(",").map((ext) => `.${ext.trim()}`).join(",")
        : undefined;
      const multiple = field.multipleFiles === true;
      const fieldName = `input_${field.id}`;

      return (
        <div className="mb-[25px]">
          <label htmlFor={inputId} className={labelClasses}>{label}</label>
          <div className="relative w-full border border-slate-400 bg-transparent">
            <input
              type="file"
              {...inputAccessibility}
              disabled={!uploadsEnabled}
              accept={accept}
              multiple={multiple}
              onChange={(e) => {
                fileInputsRef.current?.set(multiple ? `${fieldName}[]` : fieldName, e.target.files);
              }}
              className="w-full px-5 py-4 text-base file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-contrast hover:file:opacity-80 cursor-pointer"
            />
          </div>
          {field.description && (
            <p id={`${inputId}-description`} className="text-sm leading-6 text-slate-600 mt-2">{field.description}</p>
          )}
          {field.allowedExtensions && (
            <p className="text-xs text-gray-400 mt-1">
              Allowed: {field.allowedExtensions}
            </p>
          )}
          {field.maxFileSize && (
            <p className="text-xs text-gray-400 mt-1">
              Max size: {field.maxFileSize}MB
            </p>
          )}
          {error && <div id={`${inputId}-error`} className={errorClasses}>{error}</div>}
        </div>
      );
    }

    // --- HTML (display only) ---
    case "html":
      return (
        <div className="mb-[25px]">
          {field.content && (
            <div
              className="prose max-w-full"
              dangerouslySetInnerHTML={{ __html: field.content }}
            />
          )}
        </div>
      );

    // --- Textarea ---
    case "textarea":
    case "post_content":
      return (
        <div className="mb-[25px]">
          <label htmlFor={inputId} className={labelClasses}>{label}</label>
          <textarea
            {...inputAccessibility}
            {...register(name, validation)}
            placeholder={field.placeholder}
            className="relative w-full m-0 bg-transparent border border-slate-400 appearance-none rounded-md shadow-none outline-none px-5 py-4 focus:border-sky-700 focus:ring-2 focus:ring-sky-700 min-h-[150px] max-w-full text-base"
            rows={4}
          />
          {field.description && (
            <p id={`${inputId}-description`} className="text-sm leading-6 text-slate-600 mt-2">{field.description}</p>
          )}
          {error && <div id={`${inputId}-error`} className={errorClasses}>{error}</div>}
        </div>
      );

    // --- Select / Dropdown ---
    case "select":
      return (
        <div className="mb-[25px]">
          <label htmlFor={inputId} className={labelClasses}>{label}</label>
          <div className="relative">
            <select
              {...inputAccessibility}
            {...register(name, validation)}
              className={inputClasses}
            >
              <option value="">{field.placeholder || "Select..."}</option>
              {field.choices?.map((choice) => (
                <option key={choice.value} value={choice.value}>
                  {choice.text}
                </option>
              ))}
            </select>
            <div className="absolute right-[30px] top-1/2 -translate-y-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-[#ccd7de] pointer-events-none" />
          </div>
          {error && <div id={`${inputId}-error`} className={errorClasses}>{error}</div>}
        </div>
      );

    // --- Checkbox ---
    case "checkbox":
      return (
        <div className="mb-[25px]">
          <span className={labelClasses}>{label}</span>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {field.choices?.map((choice, idx) => (
              <label key={choice.value} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  value={choice.value}
                  {...register(`input_${field.id}_${idx + 1}`, validation)}
                />
                {choice.text}
              </label>
            ))}
          </div>
          {error && <div id={`${inputId}-error`} className={errorClasses}>{error}</div>}
        </div>
      );

    // --- Radio ---
    case "radio":
      return (
        <div className="mb-[25px]">
          <span className={labelClasses}>{label}</span>
          <div className="flex flex-wrap max-w-[500px]">
            {field.choices?.map((choice) => (
              <label key={choice.value} className="mr-5 mb-2 cursor-pointer">
                <input
                  type="radio"
                  value={choice.value}
                  {...register(name, validation)}
                  className="peer sr-only"
                />
                <span className="flex items-center justify-center min-w-[125px] px-[25px] py-[10px] bg-[#f2f2f2] transition-all duration-300 cursor-pointer hover:bg-[#2c312c] hover:text-white peer-checked:bg-slate-900 peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-sky-700">
                  {choice.text}
                </span>
              </label>
            ))}
          </div>
          {error && <div id={`${inputId}-error`} className={errorClasses}>{error}</div>}
        </div>
      );

    // --- Email (with optional confirm) ---
    case "email": {
      const hasConfirm = field.emailConfirmEnabled && field.inputs && field.inputs.length > 1;
      return (
        <div className="mb-[25px]">
          <label htmlFor={inputId} className={labelClasses}>{label}</label>
          <input
            type="email"
            {...inputAccessibility}
            {...register(name, {
              ...validation,
              pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Invalid email" },
            })}
            placeholder={field.placeholder || field.inputs?.[0]?.label || ""}
            className={inputClasses}
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
          />
          {error && <div id={`${inputId}-error`} className={errorClasses}>{error}</div>}
          {hasConfirm && (
            <div className="mt-4">
              <input
                type="email"
                {...register(`input_${field.id}_2`, {
                  required: field.isRequired ? "Please confirm your email" : false,
                })}
                placeholder={field.inputs?.[1]?.label || "Confirm Email"}
                className={inputClasses}
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                aria-label="Confirm email"
              />
              <span className="text-xs text-gray-500 mt-1 block">Confirm Email</span>
              {errors[`input_${field.id}_2`]?.message && (
                <div className={errorClasses}>{errors[`input_${field.id}_2`]?.message as string}</div>
              )}
            </div>
          )}
        </div>
      );
    }

    // --- Phone ---
    case "phone":
      return (
        <div className="mb-[25px]">
          <label htmlFor={inputId} className={labelClasses}>{label}</label>
          <input
            type="tel"
            {...inputAccessibility}
            {...register(name, validation)}
            placeholder={field.placeholder}
            className={inputClasses}
            autoComplete="tel"
          />
          {error && <div id={`${inputId}-error`} className={errorClasses}>{error}</div>}
        </div>
      );

    // --- Number ---
    case "number":
      return (
        <div className="mb-[25px]">
          <label htmlFor={inputId} className={labelClasses}>{label}</label>
          <input
            type="number"
            {...inputAccessibility}
            {...register(name, validation)}
            placeholder={field.placeholder}
            className={inputClasses}
          />
          {error && <div id={`${inputId}-error`} className={errorClasses}>{error}</div>}
        </div>
      );

    // --- Date ---
    case "date":
      return (
        <div className="mb-[25px]">
          <label htmlFor={inputId} className={labelClasses}>{label}</label>
          <input
            type="date"
            {...inputAccessibility}
            {...register(name, validation)}
            className={inputClasses}
          />
          {error && <div id={`${inputId}-error`} className={errorClasses}>{error}</div>}
        </div>
      );

    // --- Time ---
    case "time":
      return (
        <div className="mb-[25px]">
          <label htmlFor={inputId} className={labelClasses}>{label}</label>
          <input
            type="time"
            {...inputAccessibility}
            {...register(name, validation)}
            className={inputClasses}
          />
          {error && <div id={`${inputId}-error`} className={errorClasses}>{error}</div>}
        </div>
      );

    // --- Website / URL ---
    case "website":
      return (
        <div className="mb-[25px]">
          <label htmlFor={inputId} className={labelClasses}>{label}</label>
          <input
            type="url"
            {...inputAccessibility}
            {...register(name, validation)}
            placeholder={field.placeholder || "https://"}
            className={inputClasses}
          />
          {error && <div id={`${inputId}-error`} className={errorClasses}>{error}</div>}
        </div>
      );

    // --- Address (compound) ---
    case "address": {
      const addressInputs = field.inputs?.filter((inp) => !inp.isHidden) || [];
      return (
        <div className="mb-[25px]">
          <p className={labelClasses}>{label}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {addressInputs.map((inp) => {
              const subName = `input_${inp.id}`;
              const subError = errors[subName]?.message as string;
              return (
                <div key={inp.id} className={inp.label.toLowerCase().includes("street") ? "sm:col-span-2" : ""}>
                  <input
                    type="text"
                    id={`${inputId}-${inp.id}`}
                    aria-label={`${field.label}: ${inp.label}`}
                    aria-required={field.isRequired || undefined}
                    aria-invalid={!!subError || !!serverErrors[subName]}
                    {...register(subName, field.isRequired ? { required: `${inp.label} is required` } : {})}
                    placeholder={inp.label}
                    className={inputClasses}
                    autoComplete={inp.autocompleteAttribute}
                  />
                  <label htmlFor={`${inputId}-${inp.id}`} className="text-xs text-gray-500 mt-1 block">{inp.label}</label>
                  {subError && <div className={errorClasses}>{subError}</div>}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // --- Consent ---
    case "consent":
      return (
        <div className="mb-[25px]">
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              {...inputAccessibility}
              {...register(name, field.isRequired ? { required: `${field.label} is required` } : {})}
              className="mt-1"
            />
            <span className="text-sm">{label}</span>
          </label>
          {field.description && (
            <p className="text-xs text-gray-500 mt-1 ml-6">{field.description}</p>
          )}
          {error && <div id={`${inputId}-error`} className={errorClasses}>{error}</div>}
        </div>
      );

    // --- Section break ---
    case "section":
      return (
        <div className="mb-[25px] border-b border-gray-200 pb-4">
          {field.label && <h3 className="text-lg font-semibold text-gray-900">{field.label}</h3>}
          {field.description && <p className="text-sm text-gray-500 mt-1">{field.description}</p>}
        </div>
      );

    // --- Post Image ---
    case "post_image": {
      const accept = field.allowedExtensions
        ? field.allowedExtensions.split(",").map((ext) => `.${ext.trim()}`).join(",")
        : "image/*";
      const fieldName = `input_${field.id}`;
      return (
        <div className="mb-[25px]">
          <label htmlFor={inputId} className={labelClasses}>{label}</label>
          <div className="relative w-full border border-slate-400 bg-transparent">
            <input
              type="file"
              {...inputAccessibility}
              disabled={!uploadsEnabled}
              accept={accept}
              onChange={(e) => {
                fileInputsRef.current?.set(fieldName, e.target.files);
              }}
              className="w-full px-5 py-4 text-base file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-contrast hover:file:opacity-80 cursor-pointer"
            />
          </div>
          {field.description && (
            <p id={`${inputId}-description`} className="text-sm leading-6 text-slate-600 mt-2">{field.description}</p>
          )}
          {error && <div id={`${inputId}-error`} className={errorClasses}>{error}</div>}
        </div>
      );
    }

    // --- Default (text, unknown types) ---
    default:
      return (
        <div className="mb-[25px]">
          {field.label && <label htmlFor={inputId} className={labelClasses}>{label}</label>}
          <input
            type="text"
            list={listId}
            autoComplete={field.label === "Full Name" ? "name" : undefined}
            inputMode={/^(Vehicle Year|Mileage)/i.test(field.label) ? "numeric" : undefined}
            {...inputAccessibility}
            {...register(name, validation)}
            placeholder={field.placeholder}
            className={inputClasses}
          />
          {field.description && (
            <p id={`${inputId}-description`} className="text-sm leading-6 text-slate-600 mt-2">{field.description}</p>
          )}
          {error && <div id={`${inputId}-error`} className={errorClasses}>{error}</div>}
        </div>
      );
  }
}
