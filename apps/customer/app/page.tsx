import { brand } from "@milo/config/brand";
import { ComingSoon } from "@milo/ui";

export default function HomePage() {
  return (
    <ComingSoon
      milestone="Milestone 0 · setup"
      title={brand.tagline}
      description={`Miło is getting ready to bring food from local spots in ${brand.launchArea} to your door. Pay cash when it arrives.`}
    >
      <div className="flex flex-wrap gap-3">
        <span className="rounded-[14px] bg-main px-5 py-3 font-bold text-on shadow-glow">
          Launching in {brand.launchArea}
        </span>
        <span className="rounded-[14px] bg-chip px-5 py-3 font-semibold">Cash on delivery</span>
      </div>
    </ComingSoon>
  );
}
