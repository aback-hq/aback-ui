import * as React from "react";

/**
 * True while the element's content is larger than the element, so it scrolls.
 * A scroll area only needs to be a Tab stop with a name while there is
 * something to scroll to.
 */
export function useOverflow(ref: React.RefObject<HTMLElement | null>) {
  const [overflows, setOverflows] = React.useState(false);

  React.useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => {
      setOverflows(
        element.scrollWidth > element.clientWidth + 1 || element.scrollHeight > element.clientHeight + 1,
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    for (const child of element.children) observer.observe(child);
    return () => observer.disconnect();
  }, [ref]);

  return overflows;
}
