import { useRef } from 'react';
import Icon from './Icon.jsx';

// El botón "+" se mantiene montado al pasar de 0 a 1 para no perder el foco.
export default function Stepper({ name, quantity, onChange, onEmpty, disabled }) {
  const plus = useRef(null);

  function subtract() {
    if (quantity === 1) (onEmpty || (() => plus.current?.focus()))();
    onChange(quantity - 1);
  }

  return (
    <div className="stepper" role="group" aria-label={`Cantidad de ${name}`}>
      {quantity > 0 && (
        <>
          <button
            type="button"
            className="stepper__minus"
            aria-label={`Quitar ${name}`}
            disabled={disabled}
            onClick={subtract}
          >
            <Icon name="minus" size={18} />
          </button>
          <span className="stepper__count">{quantity}</span>
        </>
      )}
      <button
        ref={plus}
        type="button"
        className="stepper__plus"
        aria-label={`Agregar ${name}`}
        disabled={disabled || quantity >= 99}
        onClick={() => onChange(quantity + 1)}
      >
        <Icon name="plus" size={20} />
      </button>
    </div>
  );
}
