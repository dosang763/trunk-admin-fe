import { Button } from "../bases/Button";
import NextIcon from "../icons/NextIcon";
import PrevIcon from "../icons/PrevIcon";

interface ArrowProps {
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
}

export const PrevArrow = ({ className, onClick, disabled }: ArrowProps) => (
  <Button
    className={`${className} ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
    onClick={onClick}
    disabled={disabled}
  >
    <PrevIcon />
  </Button>
);

export const NextArrow = ({ className, onClick, disabled }: ArrowProps) => (
  <Button
    className={`${className} ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
    onClick={onClick}
    disabled={disabled}
  >
    <NextIcon />
  </Button>
);
