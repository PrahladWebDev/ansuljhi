"use client";
export default function Err({ reset }) {
  return <div className="sheet page"><section className="wrap prose"><h1 className="title">The record room is locked</h1><p className="lead">We couldn’t load this page. Try again in a minute.</p><button className="btn" onClick={reset}>Try again</button></section></div>;
}
