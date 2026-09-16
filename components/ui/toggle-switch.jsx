'use client'

/**
 * Komponent przełącznika (toggle switch) zgodny z ARIA.
 *
 * @param {boolean}  checked    - Aktualny stan (włączony/wyłączony)
 * @param {function} onChange   - Callback wywoływany przy kliknięciu
 * @param {boolean}  [disabled] - Czy przełącznik jest wyłączony
 * @param {string}   ariaLabel  - Etykieta dostępności (opisuje co przełącznik kontroluje)
 * @param {'md'|'sm'} [size]   - Rozmiar przełącznika ('md' domyślnie, 'sm' — mniejszy)
 */
export function ToggleSwitch({ checked, onChange, disabled = false, ariaLabel, size = 'md' }) {
  const isSm = size === 'sm'

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={onChange}
      disabled={disabled}
      className={`relative inline-flex shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? 'bg-brand' : 'bg-gray-700'
      } ${isSm ? 'h-5 w-9' : 'h-6 w-11'}`}
    >
      <span
        className={`pointer-events-none inline-block transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
          isSm
            ? `size-4 ${checked ? 'translate-x-4' : 'translate-x-0'}`
            : `size-5 ${checked ? 'translate-x-5' : 'translate-x-0'}`
        }`}
      />
    </button>
  )
}

export default ToggleSwitch
