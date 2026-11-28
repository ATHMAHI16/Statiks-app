"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Briefcase, ExternalLink, Plus, Rocket, Trash2 } from "lucide-react";
import { getPointerCoords } from "@/lib/fx";
import { useStatiksStore } from "@/store/useStatiksStore";
import { CareerStatus, HackathonStatus } from "@/types/statiks";
import { TactileButton } from "../TactileButton";

const CAREER_STAGES: CareerStatus[] = [
  "Target",
  "Applied",
  "OA",
  "Interview",
  "Offer",
  "Rejected",
];

const HACK_STAGES: HackathonStatus[] = [
  "Upcoming",
  "Active",
  "Submitted",
  "Finalist",
  "Won",
];

export function CareerView() {
  const {
    careerOpportunities,
    hackathonsProjects,
    addCareerOpportunity,
    advanceCareerStatus,
    deleteCareerOpportunity,
    addHackathonProject,
    advanceHackathonStatus,
    deleteHackathonProject,
  } = useStatiksStore();

  // New Career Form
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [season, setSeason] = useState("Summer 2027");
  const [portalUrl, setPortalUrl] = useState("");

  // New Hackathon Form
  const [hackName, setHackName] = useState("");
  const [itemType, setItemType] = useState<
    "Hackathon" | "Portfolio Project" | "Research"
  >("Hackathon");
  const [track, setTrack] = useState("");
  const [techStack, setTechStack] = useState("");
  const [hackUrl, setHackUrl] = useState("");

  const handleAddCareer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) return;
    addCareerOpportunity({
      company: company.trim(),
      role: role.trim(),
      season: season.trim(),
      status: "Target",
      portal_url: portalUrl.trim() || undefined,
    });
    setCompany("");
    setRole("");
    setPortalUrl("");
  };

  const handleAddHack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hackName.trim()) return;
    addHackathonProject({
      name: hackName.trim(),
      item_type: itemType,
      track: track.trim() || undefined,
      tech_stack: techStack.trim() || undefined,
      status: "Upcoming",
      url: hackUrl.trim() || undefined,
    });
    setHackName("");
    setTrack("");
    setTechStack("");
    setHackUrl("");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Placements & Quant Pipeline */}
      <div className="space-y-4">
        <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-dark)] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-[var(--accent-lime)]" />
              <h2 className="font-display text-2xl tracking-wider text-white">
                PLACEMENTS & QUANT PIPELINE
              </h2>
            </div>
            <span className="font-mono text-[11px] text-[var(--accent-lime)]">
              +40 XP / STAGE • +300 XP OFFER
            </span>
          </div>

          <form onSubmit={handleAddCareer} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              required
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Company / Competition"
              className="px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white"
            />
            <input
              type="text"
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Role / Track"
              className="px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white"
            />
            <input
              type="text"
              value={season}
              onChange={(e) => setSeason(e.target.value)}
              placeholder="Season (e.g. Summer 2027)"
              className="px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white"
            />
            <div className="flex gap-2">
              <input
                type="url"
                value={portalUrl}
                onChange={(e) => setPortalUrl(e.target.value)}
                placeholder="Portal URL"
                className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white"
              />
              <TactileButton type="submit" variant="lime" size="sm">
                <Plus className="w-4 h-4" /> Add
              </TactileButton>
            </div>
          </form>
        </div>

        <div className="space-y-3">
          {careerOpportunities.map((c) => (
            <motion.div
              key={c.id}
              whileHover={{ y: -2 }}
              className={`p-4 rounded-2xl bg-[var(--bg-surface)] border ${
                c.status === "Offer"
                  ? "border-[var(--accent-lime)]"
                  : "border-[var(--border-dark)]"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-base text-white">{c.company}</h3>
                    {c.portal_url && (
                      <a
                        href={c.portal_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-zinc-400 hover:text-[var(--accent-core-cyan)]"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                  <p className="text-xs text-zinc-300">{c.role}</p>
                  {c.season && (
                    <span className="font-mono text-[10px] text-zinc-500">
                      {c.season} {c.channel ? `• ${c.channel}` : ""}
                    </span>
                  )}
                  {c.notes && (
                    <p className="text-xs text-zinc-400 mt-1.5">{c.notes}</p>
                  )}
                </div>
                <button
                  onClick={() => deleteCareerOpportunity(c.id)}
                  className="p-1.5 rounded-lg bg-[var(--bg-surface-2)] text-zinc-500 hover:text-[var(--accent-streak-red)] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-[var(--border-dark)]">
                {CAREER_STAGES.map((st) => (
                  <button
                    key={st}
                    onClick={(e) => advanceCareerStatus(c.id, st, getPointerCoords(e))}
                    className={`font-mono text-[11px] px-2.5 py-1 rounded-lg border cursor-pointer transition ${
                      c.status === st
                        ? st === "Offer"
                          ? "bg-[var(--accent-lime)] text-black font-bold border-transparent"
                          : st === "Rejected"
                            ? "bg-[var(--accent-streak-red)] text-white font-bold border-transparent"
                            : "bg-[var(--accent-core-cyan)] text-black font-bold border-transparent"
                        : "bg-[var(--bg-surface-2)] text-zinc-400 border-[var(--border-dark)] hover:text-white"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Hackathons & Portfolio Projects */}
      <div className="space-y-4">
        <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-dark)] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Rocket className="w-5 h-5 text-[var(--accent-pie-gold)]" />
              <h2 className="font-display text-2xl tracking-wider text-white">
                HACKATHONS & PROJECTS
              </h2>
            </div>
            <span className="font-mono text-[11px] text-[var(--accent-pie-gold)]">
              +200 XP / +75 π ON SUBMIT/WIN
            </span>
          </div>

          <form onSubmit={handleAddHack} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              required
              value={hackName}
              onChange={(e) => setHackName(e.target.value)}
              placeholder="Hackathon / Project Name"
              className="px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white"
            />
            <select
              value={itemType}
              onChange={(e) =>
                setItemType(
                  e.target.value as "Hackathon" | "Portfolio Project" | "Research"
                )
              }
              className="px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white"
            >
              <option value="Hackathon">Hackathon</option>
              <option value="Portfolio Project">Portfolio Project</option>
              <option value="Research">Research</option>
            </select>
            <input
              type="text"
              value={track}
              onChange={(e) => setTrack(e.target.value)}
              placeholder="Track / Theme"
              className="px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white"
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={techStack}
                onChange={(e) => setTechStack(e.target.value)}
                placeholder="Tech Stack"
                className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white"
              />
              <TactileButton type="submit" variant="gold" size="sm">
                <Plus className="w-4 h-4" /> Add
              </TactileButton>
            </div>
          </form>
        </div>

        <div className="space-y-3">
          {hackathonsProjects.map((h) => (
            <motion.div
              key={h.id}
              whileHover={{ y: -2 }}
              className={`p-4 rounded-2xl bg-[var(--bg-surface)] border ${
                h.status === "Won" || h.status === "Submitted"
                  ? "border-[var(--accent-pie-gold)]/70"
                  : "border-[var(--border-dark)]"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[var(--bg-surface-2)] text-[var(--accent-pie-gold)]">
                      {h.item_type}
                    </span>
                    <h3 className="font-bold text-base text-white">{h.name}</h3>
                    {h.url && (
                      <a
                        href={h.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-zinc-400 hover:text-[var(--accent-core-cyan)]"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                  {h.track && <p className="text-xs text-zinc-300 mt-1">{h.track}</p>}
                  <div className="text-[11px] font-mono text-zinc-500 mt-1">
                    {h.dates ? `${h.dates} • ` : ""}
                    {h.tech_stack}
                  </div>
                </div>
                <button
                  onClick={() => deleteHackathonProject(h.id)}
                  className="p-1.5 rounded-lg bg-[var(--bg-surface-2)] text-zinc-500 hover:text-[var(--accent-streak-red)] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-[var(--border-dark)]">
                {HACK_STAGES.map((st) => (
                  <button
                    key={st}
                    onClick={(e) => advanceHackathonStatus(h.id, st, getPointerCoords(e))}
                    className={`font-mono text-[11px] px-2.5 py-1 rounded-lg border cursor-pointer transition ${
                      h.status === st
                        ? "bg-[var(--accent-pie-gold)] text-black font-bold border-transparent"
                        : "bg-[var(--bg-surface-2)] text-zinc-400 border-[var(--border-dark)] hover:text-white"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
