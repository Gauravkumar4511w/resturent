import { FOCUS_RING_WITHIN } from './styles.js'

/**
 * Radio group built on native radios (visually hidden), so arrow keys, Space
 * and screen-reader semantics all work out of the box. Each option is a
 * <label>, styled with `optionClass(checked)`; `renderOption(option, checked)`
 * draws its content.
 */
export default function ChoiceGroup({
  legend,
  legendClassName = '',
  name,
  value,
  onChange,
  options,
  className = '',
  listClassName = '',
  optionClass,
  renderOption,
}) {
  return (
    <fieldset role="radiogroup" aria-labelledby={`${name}-legend`} className={className}>
      <legend id={`${name}-legend`} className={legendClassName}>
        {legend}
      </legend>
      <div className={listClassName}>
        {options.map((o) => {
          const checked = o.value === value
          return (
            <label
              key={o.value}
              className={`relative cursor-pointer transition ${FOCUS_RING_WITHIN} ${optionClass(checked)}`}
            >
              <input
                type="radio"
                name={name}
                value={o.value}
                checked={checked}
                onChange={() => onChange(o.value)}
                className="sr-only"
              />
              {renderOption ? renderOption(o, checked) : o.label}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
