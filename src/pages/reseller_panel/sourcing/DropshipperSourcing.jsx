import MarketerSourcing from "../../marketer_panel/sourcing/MarketerSourcing";
import { PartnerPrefsProvider } from "../../marketer_panel/partnerPrefs";

/**
 * Dropshipper panel → Product Sourcing Request (/app/sourcing-request).
 * Same form and request list as the marketer panel; requests are tagged "Dropshipper" for the admin team.
 */
export default function DropshipperSourcing() {
  return (
    <PartnerPrefsProvider>
      <div className="p-4 sm:p-6">
        <MarketerSourcing audience="dropshipper" />
      </div>
    </PartnerPrefsProvider>
  );
}
