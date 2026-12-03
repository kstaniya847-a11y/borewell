"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Droplets, LayoutDashboard, MapPin, Settings } from "lucide-react";
import Link from "next/link";

const Rainwater3D = dynamic(() => import("./Rainwater3DAdvanced"), { ssr: false });

export default function AquaPlanSystem() {
	const [data, setData] = useState({
		area: 120,
		rainfall: 100,
		annualPotential: 9600,
		tankCapacity: 3360,
		rechargeStructure: "Recharge pit",
	});
	useEffect(() => {
		try {
			const raw = localStorage.getItem("aquaplan-3d-data");
			if (raw) setData(JSON.parse(raw));
		} catch {}
	}, []);
	return (
		<div className="min-h-screen bg-[#071923] text-white">
			<header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#071923]/95 backdrop-blur-xl">
				<nav className="mx-auto flex h-20 max-w-[1380px] items-center justify-between px-5">
					<div className="flex items-center gap-3">
						<div className="grid h-11 w-11 place-items-center rounded-xl bg-[#51c9bc] text-[#092d31]">
							<Droplets size={22} />
						</div>
						<div>
							<b className="text-lg">
								AquaPlan <span className="text-[#51c9bc]">AI</span>
							</b>
							<small className="block text-[9px] font-bold uppercase tracking-[.18em] text-[#91b4bd]">
								3D system design
							</small>
						</div>
					</div>
					<div className="hidden items-center gap-7 text-sm font-semibold text-[#b5ccd1] md:flex">
						<Link href="/" className="hover:text-white">Overview</Link>
						<Link href="/3d-system" className="flex items-center gap-2 text-[#51c9bc]">
							<Settings size={15} /> 3D System
						</Link>
						<Link href="/dashboard" className="flex items-center gap-2">
							<LayoutDashboard size={15} /> Dashboard
						</Link>
					</div>
				</nav>
			</header>
			<main className="mx-auto max-w-[1380px] px-5 pb-12 pt-28">
				<div className="mb-6 flex flex-wrap items-end justify-between gap-4">
					<div>
						<p className="text-xs font-bold uppercase tracking-[.18em] text-[#51c9bc]">
							Engineering visualization
						</p>
						<h1 className="mt-2 text-4xl font-bold">
							Rainwater Harvesting System
						</h1>
						<p className="mt-2 flex items-center gap-2 text-sm text-[#91b4bd]">
							<MapPin size={14} /> Dynamic residential planning model
						</p>
					</div>
					<div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
						<p className="text-[10px] uppercase text-[#91b4bd]">
							Live calculated collection
						</p>
						<p className="mt-1 text-xl font-bold">
							{data.annualPotential.toLocaleString()}{" "}
							<span className="text-xs text-[#91b4bd]">litres/year</span>
						</p>
					</div>
				</div>
				<Rainwater3D {...data} />
			</main>
		</div>
	);
}
