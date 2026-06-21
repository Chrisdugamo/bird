import isotipo from "../assets/bird-isotipo.png";

interface Props {
  className?: string;
  /** when true, renders the mark as a flat white silhouette */
  mono?: boolean;
}

/**
 * bird isotipo — the official brand mark (emerald swift in flight).
 * Sized by the passed className; the image keeps its aspect ratio.
 */
export default function BirdMark({ className = "h-10 w-10", mono = false }: Props) {
  return (
    <img
      src={isotipo}
      alt="bird"
      draggable={false}
      className={`${className} object-contain select-none ${mono ? "brightness-0 invert" : ""}`}
    />
  );
}
