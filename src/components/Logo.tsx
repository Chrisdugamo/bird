import logo from "../assets/bird-logo.png";

interface Props {
  showTagline?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const HEIGHTS = {
  sm: "h-7",
  md: "h-9",
  lg: "h-14",
};

export default function Logo({ showTagline = false, size = "md", className = "" }: Props) {
  return (
    <div className={`flex flex-col items-start ${className}`}>
      <img
        src={logo}
        alt="bird"
        draggable={false}
        className={`${HEIGHTS[size]} w-auto select-none`}
      />
      {showTagline && (
        <span className="mt-2 text-[0.6rem] font-medium uppercase tracking-[0.25em] text-bird-400">
          Muévete libre · Llega lejos
        </span>
      )}
    </div>
  );
}
