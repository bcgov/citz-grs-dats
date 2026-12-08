import { ENV } from "@/config";
import { sendEmail } from "@/modules/ches/utils";
import { transferFailEmail } from "./email";

type Props = {
  processName: string;
  subject: string;
  userEmail?: string | undefined;
  accession: string;
  application: string;
  error: unknown;
};

// Notifies GIM of a failed transfer. Production only; never throws.
export const sendTransferFailEmail = ({
  processName,
  subject,
  userEmail,
  accession,
  application,
  error,
}: Props) => {
  if (ENV.ENVIRONMENT !== "prod") return;

  const errorMessage = error instanceof Error ? error.message : "Unknown error";

  sendEmail({
    bodyType: "html",
    body: transferFailEmail(
      processName,
      userEmail ?? "Unknown",
      accession,
      application,
      errorMessage
    ),
    to: ["GIM@gov.bc.ca"],
    subject,
  }).catch((emailError) =>
    console.error("Failed to send transfer failure email:", emailError)
  );
};
