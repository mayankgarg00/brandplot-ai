"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BlackHoleHeroSection } from "@/components/ui/blackhole-hero-section";
import { Sparkles, ArrowRight, Zap, Brain, BarChart3, Play } from "lucide-react";

/** True while the viewport is narrow (mobile). */
function useNarrow(query = "(max-width: 767px)") {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const m = window.matchMedia(query);
    const sync = () => setNarrow(m.matches);
    sync();
    m.addEventListener("change", sync);
    return () => m.removeEventListener("change", sync);
  }, [query]);
  return narrow;
}

const features = [
  { icon: Brain, label: "Brand Brain", desc: "Persistent AI memory for your voice & audience" },
  { icon: Zap, label: "Agent Center", desc: "Autonomous multi-agent campaign pipeline" },
  { icon: BarChart3, label: "Analytics", desc: "Real-time performance across every platform" },
];

export default function LandingPage() {
  const narrow = useNarrow();

  return (
    <div style={{ position: 'relative', minHeight: '100vh', width: '100%', background: '#000', overflow: 'hidden' }}>
      {/* ── Black Hole Canvas ──────────────────────────────────── */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%', zIndex: 0 }}>
        <BlackHoleHeroSection
          style={{ width: '100%', height: '100%' }}
          focus={narrow ? [0.5, 0.72] : [0.74, 0.48]}
          scrim={narrow ? "top" : "left"}
          scrimStrength={0.88}
          distance={24}
          elevation={narrow ? -7 : -5.5}
          fov={narrow ? 58 : 42}
          glow={narrow ? 0.85 : 1.1}
          steps={narrow ? 200 : 300}
          resolution={narrow ? 0.6 : 0.7}
          hotColor="#FFF3DE"
          midColor="#FF8C38"
          coolColor="#6B2A08"
          doppler={0.4}
          vignette={0.22}
          exposure={0.95}
          starBrightness={0}
        />
      </div>

      {/* ── Nav ───────────────────────────────────────────────── */}
      <nav style={{ position: 'relative', zIndex: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 80px' }}>
        <Link href="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <div style={{
            width: 32, height: 32, borderRadius: 9,
            background: "linear-gradient(135deg, #FFB75E, #E05D00)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 2px 12px rgba(224, 93, 0, 0.45)",
          }}>
            <Sparkles size={15} color="white" />
          </div>
          <span style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 15, fontWeight: 800, color: "#fff", letterSpacing: "-0.3px" }}>
            BrandPilot <span style={{ color: "#FDBA74" }}>AI</span>
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <Link
            href="/demo"
            style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "7px 14px",
              borderRadius: 10,
              border: "1px solid rgba(255,255,255,0.15)",
              color: "rgba(255,255,255,0.75)",
              fontSize: 13, fontWeight: 600,
              textDecoration: "none",
              backdropFilter: "blur(8px)",
              background: "rgba(255,255,255,0.04)",
              transition: "all 0.15s",
            }}
          >
            <Play size={12} style={{ fill: "currentColor" }} />
            Watch Demo
          </Link>
          <Link
            href="/dashboard"
            style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "7px 16px",
              borderRadius: 10,
              background: "#E05D00",
              color: "#fff",
              fontSize: 13, fontWeight: 700,
              textDecoration: "none",
              boxShadow: "0 2px 12px rgba(224, 93, 0, 0.45)",
              transition: "all 0.15s",
            }}
          >
            Open App
            <ArrowRight size={14} />
          </Link>
        </div>
      </nav>

      {/* ── Hero Copy ─────────────────────────────────────────── */}
      <div style={{ position: 'relative', zIndex: 20, display: 'flex', minHeight: 'calc(100vh - 80px)', alignItems: 'center' }}>
        <div
          style={{
            maxWidth: "36rem",
            padding: narrow ? "48px 24px" : "0 48px 0 80px",
          }}
        >
          {/* Pill */}
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 7,
            padding: "5px 12px",
            borderRadius: 999,
            background: "rgba(255, 140, 56, 0.12)",
            border: "1px solid rgba(255, 140, 56, 0.3)",
            marginBottom: 28,
          }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#FDBA74", animation: "pulse 2s infinite" }} />
            <span style={{ fontSize: 11.5, fontWeight: 700, color: "#FF8C38", letterSpacing: "0.05em" }}>
              AUTONOMOUS AI · DEMO LIVE
            </span>
          </div>

          {/* Headline */}
          <h1 style={{
            fontFamily: "'Plus Jakarta Sans',sans-serif",
            fontSize: narrow ? "2.4rem" : "3.6rem",
            fontWeight: 800,
            lineHeight: 1.06,
            letterSpacing: "-0.04em",
            color: "#fff",
            margin: 0,
          }}>
            Your brand,{" "}
            <span style={{ background: "linear-gradient(135deg, #FFB75E, #E05D00)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
              on autopilot
            </span>
          </h1>

          {/* Sub */}
          <p style={{
            fontSize: 15.5,
            color: "rgba(255,255,255,0.55)",
            lineHeight: 1.65,
            marginTop: 20,
            maxWidth: "30rem",
          }}>
            BrandPilot AI autonomously manages your entire social media presence — strategy,
            content generation, scheduling, analytics, and audience engagement across every platform.
          </p>

          {/* CTAs */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 36 }}>
            <Link
              href="/agent"
              style={{
                display: "inline-flex", alignItems: "center", gap: 8,
                padding: "12px 22px",
                borderRadius: 12,
                background: "#E05D00",
                color: "#fff",
                fontSize: 14, fontWeight: 700,
                textDecoration: "none",
                boxShadow: "0 4px 24px rgba(224, 93, 0, 0.4), 0 0 0 1px rgba(224, 93, 0, 0.2)",
                transition: "all 0.15s",
              }}
            >
              <Zap size={15} style={{ fill: "currentColor" }} />
              Run AI Campaign
            </Link>
            <Link
              href="/demo"
              style={{
                display: "inline-flex", alignItems: "center", gap: 8,
                padding: "12px 22px",
                borderRadius: 12,
                background: "rgba(255,255,255,0.05)",
                backdropFilter: "blur(12px)",
                border: "1px solid rgba(255,255,255,0.12)",
                color: "rgba(255,255,255,0.8)",
                fontSize: 14, fontWeight: 600,
                textDecoration: "none",
                transition: "all 0.15s",
              }}
            >
              <Play size={14} style={{ fill: "currentColor" }} />
              Watch Demo
            </Link>
          </div>

          {/* Feature pills */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 40 }}>
            {features.map(({ icon: Icon, label, desc }) => (
              <div
                key={label}

                title={desc}
                style={{
                  display: "flex", alignItems: "center", gap: 7,
                  padding: "6px 12px",
                  borderRadius: 8,
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  backdropFilter: "blur(8px)",
                }}
              >
                <Icon size={13} style={{ color: "#FF8C38" }} />
                <span style={{ fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.6)" }}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Bottom attribution ────────────────────────────────── */}
      <div style={{ position: "absolute", bottom: 20, right: 24, textAlign: "right", zIndex: 20 }}>
        <div style={{ fontSize: 10.5, color: "rgba(255,255,255,0.2)", fontWeight: 500, letterSpacing: "0.04em" }}>
          Physically-accurate gravitational lensing · WebGL2
        </div>
      </div>
    </div>
  );
}
