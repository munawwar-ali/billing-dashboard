import { useEffect, useRef } from "react";
import HL from "./hairline";

// Mounts a hairline figure. `pick` lets the page choose a part (scroll position, list hover).
export default function Figure({ figure, pick, label }) {
  const stage = useRef(null), svg = useRef(null), read = useRef(null), handle = useRef(null);
  useEffect(() => {
    HL.inject(document);
    handle.current = figure.mount({ stage: stage.current, svg: svg.current, read: read.current }, figure.range[1]);
    return () => handle.current.destroy();
  }, [figure]);
  useEffect(() => { if (pick !== undefined) handle.current?.show(pick); }, [pick]);
  return (
    <figure className="fig">
      <div ref={stage} data-hairline={figure.name}><svg ref={svg} viewBox="0 0 400 320" role="img" aria-label={label} /></div>
      <figcaption ref={read} />
    </figure>
  );
}
