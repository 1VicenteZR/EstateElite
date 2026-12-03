const LogoEstateElite = ({ className = '', iconSize = 32 }) => (
  <div className={`flex items-center gap-2.5 ${className}`}>
    <svg
      width={iconSize}
      height={iconSize}
      viewBox="0 0 200 200"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="flex-shrink-0"
    >
      <path
        d="M40 100 L100 40 L160 100 L160 160 L40 160 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="8"
        strokeLinejoin="round"
      />
      <path
        d="M75 160 L75 110 L125 110 L125 160"
        fill="none"
        stroke="currentColor"
        strokeWidth="8"
        strokeLinejoin="round"
      />
      <path
        d="M90 75 L110 75 M90 85 L110 85 M90 95 L110 95"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M30 105 L100 35 L170 105"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
    <span className="font-headline font-bold text-[20px] leading-none tracking-tight">
      EstateElite
    </span>
  </div>
);

export default LogoEstateElite;
