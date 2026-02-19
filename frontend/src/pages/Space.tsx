import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Product3D } from "../Product3D";
import VideoCallRoom from "../components/VideoCallRoom";
import { getLiveKitToken, me } from "../api";
import type { Product } from "../types";

const demoProduct: Product = {
  productId: "elite-ring-001",
  category: "Jewelry",
  name: "Aurora Prism Elite Ring",
  description: "Premium ring for the Elite Living Space. View in 3D or tap AR to place in your room.",
  vendor: "Aurora Prism",
  variants: [
    {
      variantId: "v1",
      label: "White Gold · 0.5ct",
      price: 2499,
      currency: "USD",
      metal: "WhiteGold",
      bandWidthMm: 2,
      diamondCarat: 0.5,
      diamondCut: "Round"
    }
  ],
  threeD: {
    modelUrl: "/models/sample-ring.glb",
    posterUrl: "/models/ring-poster.png",
    envImage: "/models/studio.hdr"
  },
  media: { photos: [] },
  sustainability: { labGrown: true, recycledGoldPct: 75 },
  warrantyYears: 2
};

const spaceTitles: Record<string, string> = {
  "elite-room-001": "Elite Living Space — Aurora Prism",
  "vault-room-002": "Vault Room — Premium Collection",
  "communication-003": "Communication"
};

const DEFAULT_VIDEO_ROOM = "aurora-communication";

export default function Space() {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();
  const variant = demoProduct.variants[0];
  const title = (id && spaceTitles[id]) || id || "Space";
  const isCommunication = id === "communication-003";

  const [inCall, setInCall] = useState(false);
  const [videoToken, setVideoToken] = useState<{
    token: string;
    url: string;
    roomName: string;
    displayName: string;
  } | null>(null);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [videoLoading, setVideoLoading] = useState(false);

  const joinVideoCall = async () => {
    setVideoError(null);
    setVideoLoading(true);
    try {
      let displayName = "Guest";
      try {
        const user = await me();
        displayName = user.name || user.email || displayName;
      } catch {
        // use Guest
      }
      const { token, url, roomName } = await getLiveKitToken(DEFAULT_VIDEO_ROOM, displayName);
      setVideoToken({ token, url, roomName, displayName });
      setInCall(true);
    } catch (e: unknown) {
      setVideoError(e instanceof Error ? e.message : "Failed to start video call");
    } finally {
      setVideoLoading(false);
    }
  };

  const leaveVideoCall = () => {
    setInCall(false);
    setVideoToken(null);
  };

  if (isCommunication && inCall && videoToken) {
    return (
      <VideoCallRoom
        roomName={videoToken.roomName}
        displayName={videoToken.displayName}
        token={videoToken.token}
        serverUrl={videoToken.url}
        onClose={leaveVideoCall}
      />
    );
  }

  return (
    <div className="appShell">
      <header className="topBar">
        <div className="logo">Aurora Prism</div>
        <div className="topBarRight">
          <button className="btnGhost" onClick={() => nav("/")}>
            ← Back to Spaces
          </button>
        </div>
      </header>
      <main className="main spacePage">
        <h2>{title}</h2>
        {isCommunication ? (
          <p className="muted">Connect with experts, share feedback, and collaborate in this space.</p>
        ) : (
          <p className="muted">{demoProduct.description}</p>
        )}

        {!isCommunication && (
          <>
            <section className="viewerSection">
              <Product3D product={demoProduct} variantLabel={variant.label} />
            </section>
            <div className="spaceInfo">
              <div className="spaceInfoRow">
                <span className="muted">Product</span>
                <span>{demoProduct.name}</span>
              </div>
              <div className="spaceInfoRow">
                <span className="muted">Variant</span>
                <span>{variant.label}</span>
              </div>
              <div className="spaceInfoRow">
                <span className="muted">Price</span>
                <span>{variant.currency} {variant.price.toLocaleString()}</span>
              </div>
            </div>
          </>
        )}
        {isCommunication && (
          <div className="card" style={{ maxWidth: 560, marginTop: 16 }}>
            <p className="muted" style={{ marginBottom: 12 }}>
              Start a video call to connect with your team or experts. Everyone in the Communication space joins the same room.
            </p>
            <p className="muted" style={{ marginBottom: 16, fontSize: 13 }}>
              To enable video calls, add LiveKit credentials to <code>backend/.env</code>:{" "}
              <code>LIVEKIT_URL</code>, <code>LIVEKIT_API_KEY</code>, <code>LIVEKIT_API_SECRET</code>.{" "}
              Get a free account at{" "}
              <a href="https://cloud.livekit.io" target="_blank" rel="noopener noreferrer">cloud.livekit.io</a>.
            </p>
            {videoError && (
              <div
                className={videoError.toLowerCase().includes("not configured") || videoError.includes("LIVEKIT") ? "infoBox" : "errorBox"}
                style={{ marginBottom: 12 }}
              >
                {videoError}
              </div>
            )}
            <button
              type="button"
              className="btnPrimary"
              onClick={joinVideoCall}
              disabled={videoLoading}
            >
              {videoLoading ? "Connecting…" : "Join video call"}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
