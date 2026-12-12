function VisaMark() {
  return (
    <svg viewBox="0 0 48 32" className="h-10 min-h-[40px] w-[60px]" aria-hidden>
      <rect width="48" height="32" rx="4" fill="#1A1F71" />
      <text x="24" y="21" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700" fontFamily="Arial, sans-serif">
        VISA
      </text>
    </svg>
  );
}

function MastercardMark() {
  return (
    <svg viewBox="0 0 48 32" className="h-10 min-h-[40px] w-[60px]" aria-hidden>
      <rect width="48" height="32" rx="4" fill="#1a1a1a" />
      <circle cx="19" cy="16" r="8" fill="#EB001B" />
      <circle cx="29" cy="16" r="8" fill="#F79E1B" />
    </svg>
  );
}

function ApplePayMark() {
  return (
    <svg viewBox="0 0 48 32" className="h-10 min-h-[40px] w-[60px]" aria-hidden>
      <rect width="48" height="32" rx="4" fill="#111" />
      <text x="24" y="20" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="600" fontFamily="Arial, sans-serif">
        Pay
      </text>
    </svg>
  );
}

function GooglePayMark() {
  return (
    <svg viewBox="0 0 48 32" className="h-10 min-h-[40px] w-[60px]" aria-hidden>
      <rect width="48" height="32" rx="4" fill="#fff" stroke="#dadce0" />
      <text x="24" y="20" textAnchor="middle" fill="#3c4043" fontSize="8" fontWeight="700" fontFamily="Arial, sans-serif">
        GPay
      </text>
    </svg>
  );
}

export function PaymentMarks() {
  return (
    <ul className="mt-3 flex flex-wrap items-center gap-2" data-testid="payment-marks" aria-label="Visa, Mastercard, Apple Pay, Google Pay">
      <li>
        <VisaMark />
        <span className="sr-only">Visa</span>
      </li>
      <li>
        <MastercardMark />
        <span className="sr-only">Mastercard</span>
      </li>
      <li>
        <ApplePayMark />
        <span className="sr-only">Apple Pay</span>
      </li>
      <li>
        <GooglePayMark />
        <span className="sr-only">Google Pay</span>
      </li>
    </ul>
  );
}
