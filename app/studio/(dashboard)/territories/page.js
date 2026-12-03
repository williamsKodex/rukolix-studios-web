"use client";

import { useState } from "react";
import {
  Globe2,
  Lock,
  Unlock,
  Calendar,
  MapPin,
  Search,
  Filter,
  Plus,
  ShieldCheck,
  MoreVertical,
  Layers,
} from "lucide-react";

export default function TerritoryManagement() {
  const [selectedRegion, setSelectedRegion] = useState("all");

  const territoryRules = [
    {
      id: "TER-301",
      title: "OFFICIAL LOVE GAME",
      region: "North America (US/CA)",
      windowType: "Exclusive SVOD",
      startDate: "Jan 01, 2026",
      endDate: "Dec 31, 2028",
      geoStatus: "Active Access",
      rightsHolder: "Rukolix Global Inc",
    },
    {
      id: "TER-302",
      title: "Behind The Door | FLAT 7",
      region: "European Union (EU)",
      windowType: "Theatrical Holdback",
      startDate: "Feb 10, 2026",
      endDate: "May 10, 2026",
      geoStatus: "Restricted / Blocked",
      rightsHolder: "EuroCine Distribution",
    },
    {
      id: "TER-303",
      title: "Echoes of Rukolix",
      region: "Latin America (LATAM)",
      windowType: "Non-Exclusive TVOD",
      startDate: "Mar 15, 2026",
      endDate: "Mar 15, 2027",
      geoStatus: "Active Access",
      rightsHolder: "Rukolix Studios",
    },
  ];

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto text-zinc-100">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Territory Rights & Release Windows
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Configure geographic distribution, exclusivity windows, and regional
            blocklists
          </p>
        </div>
        <button className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold py-2 px-4 rounded-full transition-colors">
          <Plus size={16} />
          <span>Add Territory Deal</span>
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#181818] border border-[#272727] rounded-xl p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-zinc-400 font-medium block">
              Licensed Regions
            </span>
            <span className="text-2xl font-bold text-white mt-1 block">
              42 Countries
            </span>
          </div>
          <div className="p-3 bg-[#272727] rounded-full text-blue-400">
            <Globe2 size={20} />
          </div>
        </div>

        <div className="bg-[#181818] border border-[#272727] rounded-xl p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-zinc-400 font-medium block">
              Active GEO-Blocks
            </span>
            <span className="text-2xl font-bold text-amber-400 mt-1 block">
              12 Zones
            </span>
          </div>
          <div className="p-3 bg-[#272727] rounded-full text-amber-400">
            <Lock size={20} />
          </div>
        </div>

        <div className="bg-[#181818] border border-[#272727] rounded-xl p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-zinc-400 font-medium block">
              Holdback Windows
            </span>
            <span className="text-2xl font-bold text-emerald-400 mt-1 block">
              3 Titles
            </span>
          </div>
          <div className="p-3 bg-[#272727] rounded-full text-emerald-400">
            <Calendar size={20} />
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="bg-[#181818] border border-[#272727] rounded-xl overflow-hidden">
        {/* Controls */}
        <div className="flex items-center justify-between px-4 border-b border-[#272727] bg-[#121212]">
          <div className="flex gap-6 text-sm font-medium">
            {["all", "exclusive", "holdbacks"].map((tab) => (
              <button
                key={tab}
                onClick={() => setSelectedRegion(tab)}
                className={`py-3.5 capitalize border-b-2 transition-colors ${
                  selectedRegion === tab
                    ? "border-red-600 text-white font-semibold"
                    : "border-transparent text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search
                className="absolute left-3 top-2.5 text-zinc-500"
                size={16}
              />
              <input
                type="text"
                placeholder="Search region or title..."
                className="bg-[#1f1f1f] border border-[#272727] focus:border-zinc-500 rounded-full py-1.5 pl-9 pr-4 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none w-60"
              />
            </div>
            <button className="p-2 text-zinc-400 hover:text-white bg-[#1f1f1f] rounded-full border border-[#272727]">
              <Filter size={16} />
            </button>
          </div>
        </div>

        {/* Territory Rules Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-[#141414] text-zinc-400 font-semibold uppercase tracking-wider border-b border-[#272727]">
              <tr>
                <th className="py-3.5 px-4">Deal ID</th>
                <th className="py-3.5 px-4">Title</th>
                <th className="py-3.5 px-4">Territory / Region</th>
                <th className="py-3.5 px-4">Window Type</th>
                <th className="py-3.5 px-4">Availability Dates</th>
                <th className="py-3.5 px-4">Access Status</th>
                <th className="py-3.5 px-4">Rights Assignee</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#272727]">
              {territoryRules.map((rule) => (
                <tr
                  key={rule.id}
                  className="hover:bg-[#1f1f1f]/50 transition-colors"
                >
                  <td className="py-3.5 px-4 font-mono text-zinc-400">
                    {rule.id}
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-zinc-100">
                    {rule.title}
                  </td>
                  <td className="py-3.5 px-4 text-zinc-300">
                    <div className="flex items-center gap-1.5">
                      <MapPin size={14} className="text-red-500" />
                      <span>{rule.region}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-zinc-400">
                    {rule.windowType}
                  </td>
                  <td className="py-3.5 px-4 text-zinc-400 font-mono">
                    {rule.startDate} - {rule.endDate}
                  </td>
                  <td className="py-3.5 px-4">
                    {rule.geoStatus === "Active Access" ? (
                      <span className="inline-flex items-center gap-1 text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-2 py-0.5 rounded-full text-[10px] font-medium">
                        <Unlock size={12} /> Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-amber-400 bg-amber-950/60 border border-amber-800/40 px-2 py-0.5 rounded-full text-[10px] font-medium">
                        <Lock size={12} /> Blocked / Holdback
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-zinc-400">
                    {rule.rightsHolder}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button className="p-1.5 text-zinc-400 hover:text-white hover:bg-[#272727] rounded-full transition-colors">
                      <MoreVertical size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
