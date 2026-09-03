// import { useState, useRef, useEffect } from "react";
// import { socket } from "../socket";
// import "./VideoCall.css";

// const ICE_SERVERS = {
//   iceServers: [
//     { urls: "stun:stun.l.google.com:19302" },
//     {
//       urls: "turn:free.expressturn.com:3478",
//       username: import.meta.env.VITE_TURN_USERNAME,
//       credential: import.meta.env.VITE_TURN_CREDENTIAL,
//     },
//   ],
// };

// // --- icons ---------------------------------------------------------------
// const MicIcon = ({ off }) => (
//   <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
//     <path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3Z" />
//     <path d="M19 11a7 7 0 0 1-14 0M12 18v3" />
//     {off && <path d="M4 4l16 16" strokeWidth="2.4" />}
//   </svg>
// );

// const CameraIcon = ({ off }) => (
//   <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
//     <path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h9A1.5 1.5 0 0 1 15 7.5v9A1.5 1.5 0 0 1 13.5 18h-9A1.5 1.5 0 0 1 3 16.5v-9Z" />
//     <path d="m15 9.5 5.4-3a.6.6 0 0 1 .9.53v9.94a.6.6 0 0 1-.9.53L15 14.5" />
//     {off && <path d="M4 4l16 16" strokeWidth="2.4" />}
//   </svg>
// );

// const HangUpIcon = () => (
//   <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
//     <path d="M12 15.5c-2.9 0-5.6-.8-8-2.2-.6-.4-.9-1.1-.8-1.8l.4-2.3c.1-.7.7-1.2 1.4-1.2h3c.7 0 1.3.5 1.4 1.2l.3 1.6c.1.6-.2 1.2-.7 1.5l-1 .6c1.1 1.3 2.5 2.3 4 3l.6-1c.4-.6 1.1-.8 1.7-.6l1.5.5c.7.2 1.1.9 1 1.6l-.3 2.2c-.1.7-.7 1.2-1.4 1.1-1.3-.2-2.6-.6-4.1-.6Z" />
//   </svg>
// );

// function VideoCall() {
//   const [roomId, setRoomId] = useState("");
//   const [joined, setJoined] = useState(false);
//   const [mediaWarning, setMediaWarning] = useState("");
//   const [audioEnabled, setAudioEnabled] = useState(true);
//   const [videoEnabled, setVideoEnabled] = useState(true);
//   const [remoteLeft, setRemoteLeft] = useState(false);
//   const [connecting, setConnecting] = useState(false);
//   const [roomFull, setRoomFull] = useState(false);

//   const localVideoRef = useRef(null);
//   const remoteVideoRef = useRef(null);
//   const localStreamRef = useRef(null);
//   const peerConnectionRef = useRef(null);
//   const roomIdRef = useRef("");
  
// useEffect(() => {
//   if (joined && localVideoRef.current && localStreamRef.current) {
//     localVideoRef.current.srcObject = localStreamRef.current;
//   }
// }, [joined]);


//   const createPeerConnection = () => {
//     const pc = new RTCPeerConnection(ICE_SERVERS);

//     if (localStreamRef.current) {
//       localStreamRef.current.getTracks().forEach((track) => {
//         pc.addTrack(track, localStreamRef.current);
//       });
//     }

//     pc.ontrack = (event) => {
//       if (remoteVideoRef.current) {
//         remoteVideoRef.current.srcObject = event.streams[0];
//       }
//       setRemoteLeft(false);
//       setConnecting(false);
//     };

//     pc.onicecandidate = (event) => {
//       if (event.candidate) {
//         socket.emit("ice-candidate", {
//           roomId: roomIdRef.current,
//           candidate: event.candidate,
//         });
//       }
//     };

//     peerConnectionRef.current = pc;
//     return pc;
//   };

//   const cleanupCall = () => {
//     peerConnectionRef.current?.close();
//     peerConnectionRef.current = null;

//     localStreamRef.current?.getTracks().forEach((track) => track.stop());
//     localStreamRef.current = null;

//     if (localVideoRef.current) localVideoRef.current.srcObject = null;
//     if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
//   };

//   useEffect(() => {
//     socket.connect();

//     socket.on("connect", () => {
//       console.log("Connected to signaling server:", socket.id);
//     });

//     socket.on("user-joined", async () => {
//       setRemoteLeft(false);
//       setConnecting(true);

//       // Starting a fresh negotiation — don't leave a stale connection around.
//       if (peerConnectionRef.current) {
//         peerConnectionRef.current.close();
//         peerConnectionRef.current = null;
//       }

//       const pc = createPeerConnection();
//       const offer = await pc.createOffer();
//       await pc.setLocalDescription(offer);
//       socket.emit("offer", { roomId: roomIdRef.current, offer });
//     });

//     socket.on("offer", async ({ offer }) => {
//       setConnecting(true);

//       // If we already have a live connection, don't stack a second one on top —
//       // tear down the old one first so we start from a clean slate.
//       if (peerConnectionRef.current) {
//         peerConnectionRef.current.close();
//         peerConnectionRef.current = null;
//       }

//       const pc = createPeerConnection();
//       await pc.setRemoteDescription(new RTCSessionDescription(offer));
//       const answer = await pc.createAnswer();
//       await pc.setLocalDescription(answer);
//       socket.emit("answer", { roomId: roomIdRef.current, answer });
//     });

//     socket.on("answer", async ({ answer }) => {
//       const pc = peerConnectionRef.current;

//       // Only apply the answer if we're actually waiting for one.
//       // Ignores duplicate/late answers instead of throwing.
//       if (!pc || pc.signalingState !== "have-local-offer") {
//         console.warn("Ignoring stray answer — signaling state was", pc?.signalingState);
//         return;
//       }

//       await pc.setRemoteDescription(new RTCSessionDescription(answer));
//     });

//     socket.on("ice-candidate", async ({ candidate }) => {
//       try {
//         if (peerConnectionRef.current) {
//           await peerConnectionRef.current.addIceCandidate(
//             new RTCIceCandidate(candidate)
//           );
//         }
//       } catch (err) {
//         console.error("Error adding ICE candidate:", err);
//       }
//     });

//     socket.on("user-left", () => {
//       peerConnectionRef.current?.close();
//       peerConnectionRef.current = null;
//       if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
//       setRemoteLeft(true);
//       setConnecting(false);
//     });

//     socket.on("room-full", () => {
//       console.log("Room is full");
//       cleanupCall();
//       setJoined(false);
//       setRoomFull(true);
//       roomIdRef.current = "";
//     });

//     return () => {
//       socket.off("connect");
//       socket.off("user-joined");
//       socket.off("offer");
//       socket.off("answer");
//       socket.off("ice-candidate");
//       socket.off("user-left");
//       socket.off("room-full");
//       socket.disconnect();
//       peerConnectionRef.current?.close();
//     };
//   }, []);

//   const getMediaWithFallback = async () => {
//     try {
//       return { stream: await navigator.mediaDevices.getUserMedia({ video: true, audio: true }), warning: "" };
//     } catch { /* fall through */ }
//     try {
//       return { stream: await navigator.mediaDevices.getUserMedia({ video: true }), warning: "No microphone detected — joining with video only." };
//     } catch { /* fall through */ }
//     try {
//       return { stream: await navigator.mediaDevices.getUserMedia({ audio: true }), warning: "No camera detected — joining with audio only." };
//     } catch { /* fall through */ }
//     return { stream: null, warning: "No camera or microphone detected — joining without media." };
//   };

//   const joinRoom = async () => {
//     setRoomFull(false);
//     if (!roomId.trim()) return;

//     const { stream, warning } = await getMediaWithFallback();

//     if (stream) {
//       localStreamRef.current = stream;
//       if (localVideoRef.current) localVideoRef.current.srcObject = stream;
//     }

//     setMediaWarning(warning);
//     setAudioEnabled(!!stream?.getAudioTracks().length);
//     setVideoEnabled(!!stream?.getVideoTracks().length);

//     roomIdRef.current = roomId;
//     socket.emit("join-room", roomId);
//     setJoined(true);
//     setConnecting(true);
//   };

//   const leaveRoom = () => {
//     socket.emit("leave-room", roomIdRef.current);
//     cleanupCall();
//     setJoined(false);
//     setRemoteLeft(false);
//     setConnecting(false);
//     setMediaWarning("");
//     roomIdRef.current = "";
//   };

//   const toggleAudio = () => {
//     const track = localStreamRef.current?.getAudioTracks()[0];
//     if (!track) return;
//     track.enabled = !track.enabled;
//     setAudioEnabled(track.enabled);
//   };

//   const toggleVideo = () => {
//     const track = localStreamRef.current?.getVideoTracks()[0];
//     if (!track) return;
//     track.enabled = !track.enabled;
//     setVideoEnabled(track.enabled);
//   };

//   if (!joined) {
//     return (
//       <div className="vc-shell">
//         <div className="vc-join-card">
//           <span className="vc-brand-mark" aria-hidden="true" />
//           <h1 className="vc-title">Start a call</h1>
//           <p className="vc-subtitle">Enter a room code to connect with someone already waiting there, or make one up to start your own.</p>
//           {roomFull && (
//             <p
//               className="vc-banner-warn"
//               style={{ position: "static", display: "inline-block", marginBottom: 14 }}
//             >
//               That room already has two people in it.
//             </p>
//           )}
//           <input
//             className="vc-input"
//             type="text"
//             placeholder="e.g. amber-fox-42"
//             value={roomId}
//             onChange={(e) => setRoomId(e.target.value)}
//             onKeyDown={(e) => e.key === "Enter" && joinRoom()}
//           />
//           <button className="vc-join-btn" onClick={joinRoom} disabled={!roomId.trim()}>
//             Join call
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="vc-call-shell">
//       {mediaWarning && <div className="vc-banner vc-banner-warn">{mediaWarning}</div>}
//       {remoteLeft && <div className="vc-banner vc-banner-info">The other person left the call.</div>}

//       <div className="vc-split">
//         <div className="vc-pane">
//           <video ref={localVideoRef} autoPlay playsInline muted className="vc-pane-video vc-mirrored" />
//           {!videoEnabled && <div className="vc-pane-off">Camera off</div>}
//           <span className="vc-pane-label">You</span>
//         </div>

//         <div className="vc-pane">
//           <video ref={remoteVideoRef} autoPlay playsInline className="vc-pane-video" />
//           {(connecting || remoteLeft) && !remoteVideoRef.current?.srcObject && (
//             <div className="vc-waiting">
//               <span className="vc-pulse-dot" />
//               {remoteLeft ? "Waiting for someone to rejoin" : "Waiting for the other person to join"}
//             </div>
//           )}
//           <span className="vc-pane-label">Guest</span>
//         </div>

//         <div className="vc-room-tag">{roomIdRef.current}</div>
//       </div>

//       <div className="vc-dock">
//         <button
//           className={`vc-dock-btn ${!audioEnabled ? "vc-dock-btn-off" : ""}`}
//           onClick={toggleAudio}
//           aria-label={audioEnabled ? "Mute microphone" : "Unmute microphone"}
//         >
//           <MicIcon off={!audioEnabled} />
//         </button>
//         <button
//           className={`vc-dock-btn ${!videoEnabled ? "vc-dock-btn-off" : ""}`}
//           onClick={toggleVideo}
//           aria-label={videoEnabled ? "Turn camera off" : "Turn camera on"}
//         >
//           <CameraIcon off={!videoEnabled} />
//         </button>
//         <button className="vc-dock-btn vc-dock-btn-hangup" onClick={leaveRoom} aria-label="Leave call">
//           <HangUpIcon />
//         </button>
//       </div>
//     </div>
//   );
// }

// export default VideoCall;




import { useState, useRef, useEffect } from "react";
import { socket } from "../socket";
import "./VideoCall.css";

const ICE_SERVERS = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    {
      urls: "turn:free.expressturn.com:3478",
      username: import.meta.env.VITE_TURN_USERNAME,
      credential: import.meta.env.VITE_TURN_CREDENTIAL,
    },
  ],
};

const MicIcon = ({ off }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3Z" />
    <path d="M19 11a7 7 0 0 1-14 0M12 18v3" />
    {off && <path d="M4 4l16 16" strokeWidth="2.4" />}
  </svg>
);

const CameraIcon = ({ off }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h9A1.5 1.5 0 0 1 15 7.5v9A1.5 1.5 0 0 1 13.5 18h-9A1.5 1.5 0 0 1 3 16.5v-9Z" />
    <path d="m15 9.5 5.4-3a.6.6 0 0 1 .9.53v9.94a.6.6 0 0 1-.9.53L15 14.5" />
    {off && <path d="M4 4l16 16" strokeWidth="2.4" />}
  </svg>
);

const HangUpIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
    <path d="M12 15.5c-2.9 0-5.6-.8-8-2.2-.6-.4-.9-1.1-.8-1.8l.4-2.3c.1-.7.7-1.2 1.4-1.2h3c.7 0 1.3.5 1.4 1.2l.3 1.6c.1.6-.2 1.2-.7 1.5l-1 .6c1.1 1.3 2.5 2.3 4 3l.6-1c.4-.6 1.1-.8 1.7-.6l1.5.5c.7.2 1.1.9 1 1.6l-.3 2.2c-.1.7-.7 1.2-1.4 1.1-1.3-.2-2.6-.6-4.1-.6Z" />
  </svg>
);

function VideoCall() {
  const [roomId, setRoomId] = useState("");
  const [joined, setJoined] = useState(false);
  const [mediaWarning, setMediaWarning] = useState("");
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [roomFull, setRoomFull] = useState(false);

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const localStreamRef = useRef(null);
  const peerConnectionRef = useRef(null);
  const roomIdRef = useRef("");

  // Attach the local stream once the <video> element actually exists
  // (it doesn't exist yet while the join card is showing).
  useEffect(() => {
    if (joined && localVideoRef.current && localStreamRef.current) {
      localVideoRef.current.srcObject = localStreamRef.current;
    }
  }, [joined]);

  const createPeerConnection = () => {
    const pc = new RTCPeerConnection(ICE_SERVERS);

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => {
        pc.addTrack(track, localStreamRef.current);
      });
    }

    pc.ontrack = (event) => {
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = event.streams[0];
      }
      setConnecting(false);
    };

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit("ice-candidate", {
          roomId: roomIdRef.current,
          candidate: event.candidate,
        });
      }
    };

    peerConnectionRef.current = pc;
    return pc;
  };

  const cleanupCall = () => {
    peerConnectionRef.current?.close();
    peerConnectionRef.current = null;

    localStreamRef.current?.getTracks().forEach((track) => track.stop());
    localStreamRef.current = null;

    if (localVideoRef.current) localVideoRef.current.srcObject = null;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
  };

  useEffect(() => {
    socket.connect();

    socket.on("connect", () => {
      console.log("Connected to signaling server:", socket.id);
    });

    socket.on("user-joined", async () => {
      setConnecting(true);

      if (peerConnectionRef.current) {
        peerConnectionRef.current.close();
        peerConnectionRef.current = null;
      }

      const pc = createPeerConnection();
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      socket.emit("offer", { roomId: roomIdRef.current, offer });
    });

    socket.on("offer", async ({ offer }) => {
      setConnecting(true);

      if (peerConnectionRef.current) {
        peerConnectionRef.current.close();
        peerConnectionRef.current = null;
      }

      const pc = createPeerConnection();
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit("answer", { roomId: roomIdRef.current, answer });
    });

    socket.on("answer", async ({ answer }) => {
      const pc = peerConnectionRef.current;
      if (!pc || pc.signalingState !== "have-local-offer") {
        console.warn("Ignoring stray answer — signaling state was", pc?.signalingState);
        return;
      }
      await pc.setRemoteDescription(new RTCSessionDescription(answer));
    });

    socket.on("ice-candidate", async ({ candidate }) => {
      try {
        if (peerConnectionRef.current) {
          await peerConnectionRef.current.addIceCandidate(
            new RTCIceCandidate(candidate)
          );
        }
      } catch (err) {
        console.error("Error adding ICE candidate:", err);
      }
    });

    // The other person left or disconnected — end the call for us too,
    // straight back to the join screen, same as clicking "Leave Call".
    socket.on("user-left", () => {
      cleanupCall();
      setJoined(false);
      setConnecting(false);
      setMediaWarning("");
      roomIdRef.current = "";
    });

    socket.on("room-full", () => {
      console.log("Room is full");
      cleanupCall();
      setJoined(false);
      setRoomFull(true);
      roomIdRef.current = "";
    });

    return () => {
      socket.off("connect");
      socket.off("user-joined");
      socket.off("offer");
      socket.off("answer");
      socket.off("ice-candidate");
      socket.off("user-left");
      socket.off("room-full");
      socket.disconnect();
      peerConnectionRef.current?.close();
    };
  }, []);

  const getMediaWithFallback = async () => {
    try {
      return { stream: await navigator.mediaDevices.getUserMedia({ video: true, audio: true }), warning: "" };
    } catch { /* fall through */ }
    try {
      return { stream: await navigator.mediaDevices.getUserMedia({ video: true }), warning: "No microphone detected — joining with video only." };
    } catch { /* fall through */ }
    try {
      return { stream: await navigator.mediaDevices.getUserMedia({ audio: true }), warning: "No camera detected — joining with audio only." };
    } catch { /* fall through */ }
    return { stream: null, warning: "No camera or microphone detected — joining without media." };
  };

  const joinRoom = async () => {
    setRoomFull(false);
    if (!roomId.trim()) return;

    const { stream, warning } = await getMediaWithFallback();

    if (stream) {
      localStreamRef.current = stream;
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;
    }

    setMediaWarning(warning);
    setAudioEnabled(!!stream?.getAudioTracks().length);
    setVideoEnabled(!!stream?.getVideoTracks().length);

    roomIdRef.current = roomId;
    socket.emit("join-room", roomId);
    setJoined(true);
    setConnecting(true);
  };

  const leaveRoom = () => {
    socket.emit("leave-room", roomIdRef.current);
    cleanupCall();
    setJoined(false);
    setConnecting(false);
    setMediaWarning("");
    roomIdRef.current = "";
  };

  const toggleAudio = () => {
    const track = localStreamRef.current?.getAudioTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    setAudioEnabled(track.enabled);
  };

  const toggleVideo = () => {
    const track = localStreamRef.current?.getVideoTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    setVideoEnabled(track.enabled);
  };

  if (!joined) {
    return (
      <div className="vc-shell">
        <div className="vc-join-card">
          <span className="vc-brand-mark" aria-hidden="true" />
          <h1 className="vc-title">Start a call</h1>
          <p className="vc-subtitle">Enter a room code to connect with someone already waiting there, or make one up to start your own.</p>
          {roomFull && (
            <p
              className="vc-banner-warn"
              style={{ position: "static", display: "inline-block", marginBottom: 14 }}
            >
              That room already has two people in it.
            </p>
          )}
          <input
            className="vc-input"
            type="text"
            placeholder="e.g. amber-fox-42"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && joinRoom()}
          />
          <button className="vc-join-btn" onClick={joinRoom} disabled={!roomId.trim()}>
            Join call
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="vc-call-shell">
      {mediaWarning && <div className="vc-banner vc-banner-warn">{mediaWarning}</div>}

      <div className="vc-split">
        <div className="vc-pane">
          <video ref={localVideoRef} autoPlay playsInline muted className="vc-pane-video vc-mirrored" />
          {!videoEnabled && <div className="vc-pane-off">Camera off</div>}
          <span className="vc-pane-label">You</span>
        </div>

        <div className="vc-pane">
          <video ref={remoteVideoRef} autoPlay playsInline className="vc-pane-video" />
          {connecting && !remoteVideoRef.current?.srcObject && (
            <div className="vc-waiting">
              <span className="vc-pulse-dot" />
              Waiting for the other person to join
            </div>
          )}
          <span className="vc-pane-label">Guest</span>
        </div>

        <div className="vc-room-tag">{roomIdRef.current}</div>
      </div>

      <div className="vc-dock">
        <button
          className={`vc-dock-btn ${!audioEnabled ? "vc-dock-btn-off" : ""}`}
          onClick={toggleAudio}
          aria-label={audioEnabled ? "Mute microphone" : "Unmute microphone"}
        >
          <MicIcon off={!audioEnabled} />
        </button>
        <button
          className={`vc-dock-btn ${!videoEnabled ? "vc-dock-btn-off" : ""}`}
          onClick={toggleVideo}
          aria-label={videoEnabled ? "Turn camera off" : "Turn camera on"}
        >
          <CameraIcon off={!videoEnabled} />
        </button>
        <button className="vc-dock-btn vc-dock-btn-hangup" onClick={leaveRoom} aria-label="Leave call">
          <HangUpIcon />
        </button>
      </div>
    </div>
  );
}

export default VideoCall;