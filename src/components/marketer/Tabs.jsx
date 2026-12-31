import { useEffect, useRef } from "react";
import PropTypes from "prop-types";

/** items: [key, name, number to do]. Scrolls sideways on a phone. */
export default function Tabs({ items, value, onChange }) {
  const bar = useRef(null);
  // the chosen tab can be off screen on a phone; moves only the bar, not the page
  useEffect(() => {
    const chosen = bar.current?.querySelector("[aria-selected=true]");
    if (chosen) bar.current.scrollLeft = chosen.offsetLeft - bar.current.offsetLeft - 16;
  }, [value]);
  return (
    <div ref={bar} role="tablist" className="flex overflow-x-auto overflow-y-hidden border-b border-gray-200 [scrollbar-width:none]">{items.map(([k, name, todo]) => (
      <button key={k} type="button" role="tab" aria-selected={value === k} onClick={() => onChange(k)}
        className={`whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-semibold ${value === k ? "border-teal-600 text-teal-700" : "border-transparent text-gray-600 hover:text-gray-900"}`}>
        {name}{todo > 0 && <span className="ml-1.5 rounded-full bg-rose-600 px-1.5 py-0.5 text-[11px] font-bold text-white">{todo}</span>}
      </button>
    ))}</div>
  );
}
Tabs.propTypes = { items: PropTypes.array.isRequired, value: PropTypes.string.isRequired, onChange: PropTypes.func.isRequired };
