/** Indian-menu style veg / non-veg mark: dot in a square (veg) or triangle in a square (non-veg). */
export default function VegMark({ veg, className = '' }) {
  return (
    <span
      title={veg ? 'Vegetarian' : 'Non-vegetarian'}
      className={`inline-grid size-3.5 shrink-0 place-items-center rounded-[3px] border-[1.5px] bg-white ${
        veg ? 'border-basil-600' : 'border-tomato-700'
      } ${className}`}
    >
      {veg ? (
        <span className="size-1.5 rounded-full bg-basil-600" aria-hidden="true" />
      ) : (
        <span className="size-0 border-x-[3.5px] border-b-[6px] border-x-transparent border-b-tomato-700" aria-hidden="true" />
      )}
      <span className="sr-only">{veg ? 'Vegetarian' : 'Non-vegetarian'}</span>
    </span>
  )
}
