"use client";
export default function Logout() { return <button className="btn quiet" onClick={async () => { await fetch("/api/admin/logout", { method: "POST" }); location.href = "/admin/login"; }}>Log out</button>; }
