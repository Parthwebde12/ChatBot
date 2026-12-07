import Image from "next/image";
import type { PackageRecord } from "../lib/tools/list-packages.ts";

type PackageCardProps = {
  packageInfo: PackageRecord;
  onChoose: () => void;
};

export default function PackageCard({
  packageInfo,
  onChoose,
}: PackageCardProps) {
  return (
    <article className="chat-result-card chat-package-card">
      {packageInfo.photoUrl && (
        <div className="chat-card-photo">
          <Image
            alt={packageInfo.photoAlt}
            fill
            sizes="(max-width: 700px) 90vw, 360px"
            src={packageInfo.photoUrl}
          />
        </div>
      )}
      <div className="chat-package-heading">
        <h3>{packageInfo.name}</h3>
        <p className="chat-package-price">{packageInfo.price}</p>
      </div>
      <p className="chat-package-description">{packageInfo.description}</p>
      <div>
        <h4>What&apos;s included</h4>
        <ul className="chat-package-inclusions">
          {packageInfo.inclusions.map((inclusion) => (
            <li key={inclusion}>{inclusion}</li>
          ))}
        </ul>
      </div>
      <button className="button chat-card-action" onClick={onChoose} type="button">
        Choose this jump
      </button>
    </article>
  );
}
