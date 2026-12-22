import Link from "next/link";
export default function NotFound() {
  return <div className="sheet page"><section className="wrap prose"><h1 className="title">This file isn’t on the rack</h1><p className="lead">The address may be wrong, or the file may not be published yet.</p><p><Link className="btn" href="/files">See all files</Link></p></section></div>;
}
