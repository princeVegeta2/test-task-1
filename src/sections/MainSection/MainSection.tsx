import React, { useMemo, useState } from "react";
import "./MainSection.css";
import { type ApiResponse } from "../../App";
import axios from "axios";

import loaderImg from "../../assets/images/loader.png";
import fruitImg from "../../assets/images/apple.png";
import berryImg from "../../assets/images/strawberry.png";
import veggieImg from "../../assets/images/broccoli.png";
import unknownImg from "../../assets/images/quiz.png";

interface MainSectionProps {
  data: ApiResponse | null;
}

const API_BASE = "https://test-task-server.mediolanum.f17y.com";

function fallbackImageForTitle(title?: string): string {
  const t = (title || "").toLowerCase();
  if (t.includes("fruit")) return fruitImg;
  if (t.includes("berr")) return berryImg;
  if (t.includes("veget")) return veggieImg;
  return unknownImg;
}

function buildImageUrlFromId(id?: string): string | null {
  if (!id) return null;
  const safeId = encodeURIComponent(id.trim().toLowerCase());
  return `${API_BASE}/images/${safeId}.png`;
}

function chooseImgSrc(item: { id?: string; image?: string }, fallback: string) {
  if (item.image) return new URL(item.image, API_BASE).toString();
  const byId = buildImageUrlFromId(item.id);
  return byId ?? fallback;
}

function safeHex(color?: string): string {
  if (!color) return "#f1f5f9";
  return color.startsWith("#") ? color : `#${color}`;
}

const MainSection: React.FC<MainSectionProps> = ({ data }) => {
  const title = data?.title?.trim() || "Unknown";
  const items = useMemo(() => data?.items ?? [], [data]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [texts, setTexts] = useState<Record<string, string>>({});
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [errorFor, setErrorFor] = useState<Record<string, string>>({});

  const fetchText = async (id: string) => {
    setLoadingId(id);
    setErrorFor((p) => ({ ...p, [id]: "" }));
    try {
      const res = await axios.get<{ id: string; text: string }>(
        `${API_BASE}/texts/${encodeURIComponent(id)}`
      );
      setTexts((prev) => ({ ...prev, [id]: res.data?.text ?? "" }));
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e: any) {
      const msg = e?.response?.status
        ? `HTTP ${e.response.status}`
        : e?.message ?? "unknown error";
      setErrorFor((p) => ({ ...p, [id]: `Failed to load text (${msg})` }));
    } finally {
      setLoadingId(null);
    }
  };

  const handleToggleCard = async (id: string) => {
    if (expandedId === id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(id);
    if (!texts[id]) {
      await fetchText(id);
    }
  };

  if (!data) {
    return (
      <section className="main-section">
        <div className="main-section-container">
          <div className="loader-wrap" role="status" aria-live="polite">
            <img className="loader" src={loaderImg} alt="Loading…" />
            <p className="loader-text">Loading…</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="main-section">
      <div className="main-section-container">
        <ul className="card-list" role="list">
          {items.map((item, idx) => {
            const bg = safeHex(item.color);
            const fallback = fallbackImageForTitle(title);
            const imgSrc = chooseImgSrc(item, fallback);
            const delay = `${80 * idx}ms`;
            const isExpanded = expandedId === item.id;
            const isLoading = loadingId === item.id;
            const errMsg = item.id ? errorFor[item.id] : "";

            return (
              <li
                key={item.id}
                className={`card ${isExpanded ? "expanded" : ""}`}
                style={
                  {
                    "--card-bg": bg,
                    "--anim-delay": delay,
                  } as React.CSSProperties
                }
                onClick={() => item.id && handleToggleCard(item.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if ((e.key === "Enter" || e.key === " ") && item.id) {
                    e.preventDefault();
                    handleToggleCard(item.id);
                  }
                }}
                aria-expanded={isExpanded}
                aria-label={item.name}
                title={item.name}
              >
                {/* Collapsed view */}
                {!isExpanded && (
                  <>
                    <div className="card-left">
                      <span className="card-name">
                        {item.name || "Unknown"}
                      </span>
                    </div>
                    <div className="card-right">
                      <img
                        className="card-img"
                        src={imgSrc}
                        alt={item.name || "Item"}
                        loading="lazy"
                        crossOrigin="anonymous"
                        onError={(e) => {
                          const img = e.currentTarget as HTMLImageElement;
                          if (img.src !== fallback) img.src = fallback;
                        }}
                      />
                    </div>
                  </>
                )}

                {/* Expanded view */}
                {isExpanded && (
                  <div className="card-expanded">
                    <img
                      className="card-expanded-img"
                      src={imgSrc}
                      alt={item.name || "Item"}
                      loading="lazy"
                      crossOrigin="anonymous"
                      onError={(e) => {
                        const img = e.currentTarget as HTMLImageElement;
                        if (img.src !== fallback) img.src = fallback;
                      }}
                    />
                    <h3 className="card-expanded-title">
                      {item.name || "Unknown"}
                    </h3>

                    {isLoading && (
                      <div className="inline-loader" aria-live="polite">
                        Loading…
                      </div>
                    )}

                    {!isLoading && errMsg && (
                      <p className="card-error">{errMsg}</p>
                    )}

                    {!isLoading && !errMsg && (
                      <p className="card-text">
                        {item.id ? texts[item.id] : ""}
                      </p>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default MainSection;
