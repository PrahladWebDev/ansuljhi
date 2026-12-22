import { STATUSES } from "@/lib/labels";
export default function Stamp({ status, big }) {
  return <span className={`stamp${big ? " big" : ""}`} data-status={status}>{STATUSES[status].name}</span>;
}
