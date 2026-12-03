"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BarChart3, CloudRain, Droplets, FileText, LayoutGrid, Menu, Ruler, Settings, X } from "lucide-react";

const links = [
	{ href: "/", label: "Overview", icon: LayoutGrid },
	{ href: "/planner", label: "Smart Planner", icon: Ruler },
	{ href: "/3d-system", label: "3D System Design", icon: Settings },
	{ href: "/rainfall", label: "Rainfall Intelligence", icon: CloudRain },
	{ href: "/dashboard", label: "Dashboard & Saved Plans", icon: BarChart3 },
	{ href: "/report", label: "PDF Report", icon: FileText },
];

export default function AppNav() {
	const pathname = usePathname();
	const [open, setOpen] = useState(false);
	return (
		<>
			<header className="fixed inset-x-0 top-0 z-50 border-b border-slate-200/70 bg-[#f8fbfa]/95 backdrop-blur-xl">
				<nav className="mx-auto flex h-20 max-w-[1380px] items-center justify-between px-5">
					<Link
						href="/"
						className="flex items-center gap-3"
						onClick={() => setOpen(false)}
					>
						<span className="grid h-11 w-11 place-items-center rounded-xl bg-[#102e3a] text-[#76d3c5]">
							<Droplets size={22} />
						</span>
						<span>
							<span className="block text-lg font-bold text-[#102e3a]">
								AquaPlan{" "}
								<span className="text-[#16866f]">AI</span>
							</span>
							<small className="block text-[9px] font-bold uppercase tracking-[.18em] text-slate-400">
								Water intelligence
							</small>
						</span>
					</Link>
					<div className="hidden items-center gap-1 xl:flex">
						{links.map(({ href, label, icon: Icon }) => {
							const active = pathname === href;
							return (
								<Link
									key={href}
									href={href}
									className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition ${
										active
											? "bg-[#102e3a] text-white"
											: "text-slate-500 hover:bg-slate-100 hover:text-[#102e3a]"
									}`}
								>
									<Icon size={14} />
									{label}
								</Link>
							);
						})}
					</div>
					<div className="flex items-center gap-2">
						<Link
							href="/planner"
							className="hidden rounded-full bg-[#16866f] px-5 py-3 text-sm font-bold text-white sm:block"
						>
							Start planning
						</Link>
						<button
							aria-label="Toggle navigation"
							onClick={() => setOpen((v) => !v)}
							className="grid h-11 w-11 place-items-center rounded-xl border border-slate-200 bg-white text-[#102e3a] xl:hidden"
						>
							{open ? <X size={20} /> : <Menu size={20} />}
						</button>
					</div>
				</nav>
			</header>
			{open && (
				<div className="fixed inset-x-3 top-24 z-[60] rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl xl:hidden">
					{links.map(({ href, label, icon: Icon }) => {
						const active = pathname === href;
						return (
							<Link
								key={href}
								href={href}
								onClick={() => setOpen(false)}
								className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold ${
									active
										? "bg-[#edf7f4] text-[#16866f]"
										: "text-slate-600"
								}`}
							>
								<Icon size={17} />
								{label}
							</Link>
						);
					})}
				</div>
			)}
		</>
	);
}
