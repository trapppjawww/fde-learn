import type { TableHTMLAttributes } from "react";

export function ScrollTable(props: TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className="table-scroll" tabIndex={0} role="region" aria-label="Scrollable table">
      <table {...props} />
    </div>
  );
}
