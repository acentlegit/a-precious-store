import { useEffect, useCallback, useState } from "react";
import {
  LiveKitRoom,
  useParticipants,
  useLocalParticipant,
  RoomAudioRenderer,
  ControlBar,
  VideoTrack,
  AudioTrack,
} from "@livekit/components-react";
import "@livekit/components-styles";
import { Track } from "livekit-client";

export interface VideoCallRoomProps {
  roomName: string;
  displayName: string;
  token: string;
  serverUrl: string;
  onClose: () => void;
}

function VideoGrid() {
  const participants = useParticipants();
  const { localParticipant } = useLocalParticipant();

  const getGridCols = (count: number) => {
    if (count <= 1) return "grid-cols-1";
    if (count <= 4) return "grid-cols-2";
    if (count <= 9) return "grid-cols-3";
    return "grid-cols-4";
  };

  return (
    <div className={`grid ${getGridCols(participants.length)} gap-2 h-full p-2`}>
      {participants.map((participant) => {
        const videoPub = participant.videoTrackPublications.values().next().value;
        const audioPub = participant.audioTrackPublications.values().next().value;
        const isLocal = participant.identity === localParticipant?.identity;
        const label = participant.name || participant.identity;

        return (
          <div
            key={participant.identity}
            className="relative bg-gray-800 rounded-lg overflow-hidden aspect-video min-h-[120px]"
          >
            {videoPub?.track ? (
              <VideoTrack
                trackRef={{
                  participant,
                  source: Track.Source.Camera,
                  publication: videoPub,
                }}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gray-900">
                <div className="text-center">
                  <div className="w-14 h-14 bg-gray-700 rounded-full flex items-center justify-center text-2xl mx-auto text-white">
                    {label.charAt(0).toUpperCase()}
                  </div>
                  <p className="text-white text-sm mt-1 truncate px-2">{label}</p>
                </div>
              </div>
            )}
            {audioPub?.track && !isLocal && (
              <AudioTrack
                trackRef={{
                  participant,
                  source: Track.Source.Microphone,
                  publication: audioPub,
                }}
              />
            )}
            <div className="absolute bottom-1 left-1 bg-black/70 text-white px-2 py-0.5 rounded text-xs truncate max-w-[90%]">
              {label}
              {isLocal && " (You)"}
            </div>
          </div>
        );
      })}
      {participants.length === 0 && (
        <div className="col-span-full flex items-center justify-center text-white">
          <p>Connecting…</p>
        </div>
      )}
    </div>
  );
}

export default function VideoCallRoom({
  roomName,
  displayName,
  token,
  serverUrl,
  onClose,
}: VideoCallRoomProps) {
  const [copyFeedback, setCopyFeedback] = useState(false);

  const copyInvite = useCallback(() => {
    const url = `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(roomName)}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).then(() => {
        setCopyFeedback(true);
        setTimeout(() => setCopyFeedback(false), 2000);
      });
    }
  }, [roomName]);

  return (
    <div className="fixed inset-0 z-50 bg-gray-900 flex flex-col">
      <div className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between gap-2 px-4 py-2 bg-black/80 text-white">
        <span className="font-mono text-sm truncate">Room: {roomName}</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={copyInvite}
            className="px-3 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-sm"
          >
            {copyFeedback ? "✓ Copied!" : "Copy invite link"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-sm"
          >
            Leave
          </button>
        </div>
      </div>

      <LiveKitRoom
        token={token}
        serverUrl={serverUrl}
        connect={true}
        audio={true}
        video={true}
        onDisconnected={onClose}
        onError={(err) => console.error("LiveKit error:", err)}
        style={{ height: "100%", width: "100%" }}
        options={{
          adaptiveStream: true,
          dynacast: true,
        }}
      >
        <RoomAudioRenderer />
        <div className="flex-1 min-h-0 pt-12 flex flex-col">
          <div className="flex-1 min-h-0">
            <VideoGrid />
          </div>
          <div className="flex justify-center pb-4">
            <ControlBar
              variation="minimal"
              controls={{
                microphone: true,
                camera: true,
                screenShare: true,
                leave: true,
                chat: false,
                settings: false,
              }}
            />
          </div>
        </div>
      </LiveKitRoom>
    </div>
  );
}
