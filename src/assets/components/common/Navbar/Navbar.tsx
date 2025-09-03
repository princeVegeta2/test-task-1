import React, { useState } from "react";
import "./Navbar.css";
import refImg from "../../../images/refresh.png";
import { type ApiResponse } from "../../../../App";
import axios from "axios";

interface NavbarProps {
  onDataFetched: (data: ApiResponse) => void;
}

const API_BASE = "https://test-task-server.mediolanum.f17y.com";

const Navbar: React.FC<NavbarProps> = ({ onDataFetched }) => {
  const [spinning, setSpinning] = useState(false);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");

  const handleRefreshClick = async () => {
    setSpinning(true);
    try {
      const res = await axios.get<ApiResponse>(`${API_BASE}/items/random`);
      onDataFetched(res.data);
      setTitle(res.data.title ?? "");
      setError("");
    } catch (err: unknown) {
      let message = "Failed to fetch data.";
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;
        const statusText = err.response?.statusText;
        const serverMsg =
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (err.response?.data as any)?.message ||
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (err.response?.data as any)?.error ||
          "";
        message = `Failed to fetch data${
          status ? ` (HTTP ${status}${statusText ? ` ${statusText}` : ""})` : ""
        }${serverMsg ? `: ${serverMsg}` : ""}`;
      } else if (err instanceof Error) {
        message = `Failed to fetch data: ${err.message}`;
      }
      setError(message);
      window.alert(message);
    } finally {
      setTimeout(() => setSpinning(false), 600);
    }
  };

  return (
    <div className="navbar">
      <div className="navbar-container" role="navigation" aria-label="Top bar">
        <div className="navbar-left" aria-hidden="true" />
        <h1 className="navbar-title">{title}</h1>
        <img
          src={refImg}
          alt="Refresh"
          className={`refresh-img ${spinning ? "spinning" : ""}`}
          onClick={handleRefreshClick}
        />
        <div className="sr-only" aria-live="polite">
          {error}
        </div>
      </div>
    </div>
  );
};

export default Navbar;
