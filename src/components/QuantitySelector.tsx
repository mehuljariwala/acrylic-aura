"use client";

interface QuantitySelectorProps {
  quantity: number;
  onChange: (quantity: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
}

export default function QuantitySelector({
  quantity,
  onChange,
  min = 1,
  max = 10,
  disabled = false,
}: QuantitySelectorProps) {
  const decrement = () => {
    if (quantity > min) onChange(quantity - 1);
  };

  const increment = () => {
    if (quantity < max) onChange(quantity + 1);
  };

  return (
    <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden w-fit">
      <button
        onClick={decrement}
        disabled={disabled || quantity <= min}
        className="w-10 h-10 flex items-center justify-center text-charcoal hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-lg font-light"
        aria-label="Decrease quantity"
      >
        −
      </button>

      <span
        className="w-12 h-10 flex items-center justify-center text-sm font-semibold text-charcoal border-x border-gray-200 select-none"
        aria-live="polite"
        aria-label={`Quantity: ${quantity}`}
      >
        {quantity}
      </span>

      <button
        onClick={increment}
        disabled={disabled || quantity >= max}
        className="w-10 h-10 flex items-center justify-center text-charcoal hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-lg font-light"
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  );
}
