"use client";

import { useState } from "react";
import {
  Music,
  Search,
  Filter,
  Plus,
  Play,
  Download,
  Globe,
  Radio,
  ShieldCheck,
  MoreVertical,
  Disc,
} from "lucide-react";

export default function AudioLibrary() {
  const [activeTab, setActiveTab] = useState("scores");

  const tracks = [
    {
      id: "AUD-101",
      title: "Love Game (Main Theme)",
      film: "OFFICIAL LOVE GAME",
      type: "Original Soundtrack",
      duration: "3:42",
      format: "24-bit / 48kHz WAV",
      languages: "English (Original)",
      syncRights: "Cleared",
    },
    {
      id: "AUD-102",
      title: "Flat 7 Tension Motif",
      film: "Behind The Door | FLAT 7",
      type: "Score Stem",
      duration: "2:15",
      format: "24-bit / 96kHz WAV",
      languages: "Instrumental",
      syncRights: "Cleared",
    },
    {
      id: "AUD-103",
      title: "Echoes Main Titles (French Dub)",
      film: "Echoes of Rukolix",
      type: "Language Dub",
      duration: "42:10",
      format: "AAC 5.1 Surround",
      languages: "French",
      syncRights: "In Review",
    },
  ];

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto text-zinc-100">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Audio Masters & Dubbing
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Manage film scores, soundtracks, audio stems, and localization dubs
          </p>
        </div>
        <button className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold py-2 px-4 rounded-full transition-colors">
          <Plus size={16} />
          <span>Upload Audio Master</span>
        </button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#181818] border border-[#272727] rounded-xl p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-zinc-400 font-medium block">
              Soundtrack Masters
            </span>
            <span className="text-2xl font-bold text-white mt-1 block">
              18 Tracks
            </span>
          </div>
          <div className="p-3 bg-[#272727] rounded-full text-red-500">
            <Music size={20} />
          </div>
        </div>

        <div className="bg-[#181818] border border-[#272727] rounded-xl p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-zinc-400 font-medium block">
              Localization Dubs
            </span>
            <span className="text-2xl font-bold text-white mt-1 block">
              4 Languages
            </span>
          </div>
          <div className="p-3 bg-[#272727] rounded-full text-blue-400">
            <Globe size={20} />
          </div>
        </div>

        <div className="bg-[#181818] border border-[#272727] rounded-xl p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-zinc-400 font-medium block">
              Sync Rights Status
            </span>
            <span className="text-2xl font-bold text-emerald-400 mt-1 block">
              100% Cleared
            </span>
          </div>
          <div className="p-3 bg-[#272727] rounded-full text-emerald-400">
            <ShieldCheck size={20} />
          </div>
        </div>
      </div>

      {/* Tabs & Search */}
      <div className="bg-[#181818] border border-[#272727] rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-4 border-b border-[#272727] bg-[#121212]">
          <div className="flex gap-6 text-sm font-medium">
            {["scores", "dubs", "stems"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-3.5 capitalize border-b-2 transition-colors ${
                  activeTab === tab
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
                placeholder="Search audio assets..."
                className="bg-[#1f1f1f] border border-[#272727] focus:border-zinc-500 rounded-full py-1.5 pl-9 pr-4 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none w-60"
              />
            </div>
            <button className="p-2 text-zinc-400 hover:text-white bg-[#1f1f1f] rounded-full border border-[#272727]">
              <Filter size={16} />
            </button>
          </div>
        </div>

        {/* Audio Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-[#141414] text-zinc-400 font-semibold uppercase tracking-wider border-b border-[#272727]">
              <tr>
                <th className="py-3.5 px-4">Track Title</th>
                <th className="py-3.5 px-4">Associated Title</th>
                <th className="py-3.5 px-4">Type</th>
                <th className="py-3.5 px-4">Format</th>
                <th className="py-3.5 px-4">Language / Variant</th>
                <th className="py-3.5 px-4">Sync Rights</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#272727]">
              {tracks.map((track) => (
                <tr
                  key={track.id}
                  className="hover:bg-[#1f1f1f]/50 transition-colors"
                >
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <button className="w-8 h-8 rounded-full bg-red-600/20 text-red-500 border border-red-600/40 flex items-center justify-center hover:bg-red-600 hover:text-white transition-colors">
                        <Play size={14} className="ml-0.5" />
                      </button>
                      <div>
                        <span className="font-semibold text-zinc-100 block">
                          {track.title}
                        </span>
                        <span className="text-[11px] text-zinc-500">
                          {track.duration}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-zinc-300 font-medium">
                    {track.film}
                  </td>
                  <td className="py-3.5 px-4 text-zinc-400">{track.type}</td>
                  <td className="py-3.5 px-4 font-mono text-zinc-400">
                    {track.format}
                  </td>
                  <td className="py-3.5 px-4 text-zinc-300">
                    {track.languages}
                  </td>
                  <td className="py-3.5 px-4">
                    {track.syncRights === "Cleared" ? (
                      <span className="inline-flex items-center gap-1 text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-2 py-0.5 rounded-full text-[10px] font-medium">
                        <ShieldCheck size={12} /> Cleared
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-amber-400 bg-amber-950/60 border border-amber-800/40 px-2 py-0.5 rounded-full text-[10px] font-medium">
                        Pending
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button className="p-1.5 text-zinc-400 hover:text-white hover:bg-[#272727] rounded-full transition-colors">
                        <Download size={14} />
                      </button>
                      <button className="p-1.5 text-zinc-400 hover:text-white hover:bg-[#272727] rounded-full transition-colors">
                        <MoreVertical size={16} />
                      </button>
                    </div>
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
