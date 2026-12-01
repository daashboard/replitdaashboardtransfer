import type { DealRoom, DealRoomVehicle } from "@/hooks/useDealRooms";

export function buildDealerOutreachDraft(
  room: Pick<DealRoom, "registrationZip" | "financingPreference">,
  vehicle: Pick<DealRoomVehicle, "modelYear" | "make" | "model" | "trim" | "vin" | "stockNumber" | "mustHaveOptions"> | null,
  dealershipName: string,
) {
  const vehicleName = vehicle
    ? [vehicle.modelYear, vehicle.make, vehicle.model, vehicle.trim].filter(Boolean).join(" ")
    : "";
  const subject = `Request for an itemized out-the-door quote${vehicleName ? ` — ${vehicleName}` : ""}`;
  const lines = [
    `Hello ${dealershipName.trim() || "sales team"},`,
    "",
    vehicleName
      ? `I'm considering a ${vehicleName} and would appreciate a written, itemized out-the-door quote for this exact vehicle.`
      : "I'm shopping for a vehicle and would appreciate a written, itemized out-the-door quote.",
  ];

  if (vehicle?.vin) lines.push(`VIN: ${vehicle.vin}`);
  if (vehicle?.stockNumber) lines.push(`Stock number: ${vehicle.stockNumber}`);
  if (vehicle?.mustHaveOptions?.length) lines.push(`Must-have options: ${vehicle.mustHaveOptions.join(", ")}`);
  lines.push(
    "",
    "Please confirm availability and include the MSRP, dealer discount, each incentive with its eligibility requirements, dealer add-ons, documentation fee, taxes, title and registration, and the total out-the-door price. Please identify any required add-ons or conditions and how long the quote is valid.",
  );
  if (room.registrationZip) {
    lines.push(`Please estimate taxes and registration for ZIP code ${room.registrationZip} and label any estimates.`);
  }
  if (room.financingPreference === "finance") {
    lines.push("If you include financing, please show the APR, term, and down-payment assumptions separately from the vehicle price.");
  } else if (room.financingPreference === "lease") {
    lines.push("If you include lease terms, please show the term, mileage allowance, due-at-signing amount, and payment assumptions separately from the vehicle price.");
  }
  lines.push("", "Thank you.");

  return { subject, body: lines.join("\n") };
}
