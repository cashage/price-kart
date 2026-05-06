/**
 * Platform logo components with recognizable branding
 */

export function AmazonLogo({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none">
      <rect width="100" height="100" rx="12" fill="#FF9900" />
      <text
        x="50"
        y="65"
        fontSize="48"
        fontWeight="bold"
        textAnchor="middle"
        fill="white"
        fontFamily="Arial, sans-serif"
      >
        A
      </text>
    </svg>
  );
}

export function FlipkartLogo({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none">
      <rect width="100" height="100" rx="12" fill="#0052CC" />
      <text
        x="50"
        y="65"
        fontSize="40"
        fontWeight="bold"
        textAnchor="middle"
        fill="white"
        fontFamily="Arial, sans-serif"
      >
        F
      </text>
    </svg>
  );
}

export function MeeshoLogo({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none">
      <rect width="100" height="100" rx="12" fill="#C1272D" />
      <text
        x="50"
        y="65"
        fontSize="40"
        fontWeight="bold"
        textAnchor="middle"
        fill="white"
        fontFamily="Arial, sans-serif"
      >
        M
      </text>
    </svg>
  );
}

export function RelianceLogo({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none">
      <rect width="100" height="100" rx="12" fill="#0066CC" />
      <text
        x="50"
        y="65"
        fontSize="40"
        fontWeight="bold"
        textAnchor="middle"
        fill="white"
        fontFamily="Arial, sans-serif"
      >
        R
      </text>
    </svg>
  );
}

export function CromaLogo({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none">
      <rect width="100" height="100" rx="50" fill="#12daa8" />
      <text x="50" y="65" fontSize="40" fontWeight="bold" textAnchor="middle" fill="white" fontFamily="Arial, sans-serif">C</text>
    </svg>
  );
}

export function TataCliqLogo({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none">
      <rect width="100" height="100" rx="50" fill="#da1c5c" />
      <text x="50" y="65" fontSize="40" fontWeight="bold" textAnchor="middle" fill="white" fontFamily="Arial, sans-serif">T</text>
    </svg>
  );
}

export function PlatformLogoByName({
  name,
  className = "w-12 h-12",
}: {
  name: string;
  className?: string;
}) {
  switch (name.toLowerCase()) {
    case "amazon":
      return <AmazonLogo className={className} />;
    case "flipkart":
      return <FlipkartLogo className={className} />;
    case "meesho":
      return <MeeshoLogo className={className} />;
    case "reliance":
      return <RelianceLogo className={className} />;
    case "croma":
      return <CromaLogo className={className} />;
    case "tatacliq":
    case "tata cliq":
      return <TataCliqLogo className={className} />;
    default:
      return null;
  }
}
