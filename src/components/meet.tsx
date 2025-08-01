"use client";

import { useRef, useEffect } from "react";
import { MicOff, VideoOff, Phone } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Participant } from "./participant";

// https://developer.mozilla.org/en-US/docs/Web/API/MediaTrackConstraints
const constraints: MediaStreamConstraints = {
	video: {
		height: 1080,
		facingMode: "user",
	},
	audio: {
		noiseSuppression: true,
		echoCancellation: true,
	},
};

const configuration = {
	iceServers: [
		{ urls: "stun:stun.l.google.com:19302" },
		{ urls: "stun:stun.l.google.com:5349" },
	],
};

function cols(count: number): string {
	if (count === 1) {
		return "grid-cols-1";
	} else if (count <= 4) {
		return "grid-cols-2";
	}

	return "grid-cols-3";
}

const SIGNAL_SERVER_URL = "http://localhost:42069/ws";

export function Meeting() {
	const stream = useRef<HTMLVideoElement>(null);
	const remoteStream = useRef<HTMLVideoElement>(null);

	const ws = useRef<WebSocket>(null);
	const pc = useRef<RTCPeerConnection>(null);

	// https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Connectivity
	useEffect(() => {
		async function turnOnCam() {
			// https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia
			const localStream =
				await navigator.mediaDevices.getUserMedia(constraints);

			localStream.getTracks().forEach((track) => {
				pc.current?.addTrack(track);
			});

			if (stream.current) {
				stream.current.srcObject = localStream;
			}
		}
		turnOnCam();

		ws.current = new WebSocket(SIGNAL_SERVER_URL);

		ws.current.onmessage = async ({ data }) => {
			const msg = JSON.parse(data);

			const { description, candidate } = msg;

			if (description) {
				await pc.current?.setRemoteDescription(description);

				if (description.type === "offer") {
					await pc.current?.setLocalDescription();
					ws.current?.send(
						JSON.stringify({
							description: pc.current?.localDescription,
						}),
					);
				}
			} else if (candidate) {
				await pc.current?.addIceCandidate(candidate);
			}
		};

		pc.current = new RTCPeerConnection(configuration);

		pc.current.ontrack = ({ track, streams: [stream] }) => {
			track.onunmute = () => {
				if (remoteStream.current && !remoteStream.current.srcObject) {
					// NOTE: bang to make typescript happy
					remoteStream.current.srcObject = stream!;
				}
			};
		};

		// https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Perfect_negotiation
		pc.current.onnegotiationneeded = async () => {
			await pc.current?.setLocalDescription();
			ws.current?.send(
				JSON.stringify({
					description: pc.current?.localDescription,
				}),
			);
		};

		pc.current.onicecandidate = ({ candidate }) => {
			if (ws.current) {
				ws.current.send(
					JSON.stringify({
						candidate,
					}),
				);
			}
		};

		return () => {
			ws.current?.close();
			pc.current?.close();

			if (stream.current?.srcObject) {
				(stream.current.srcObject as MediaStream)
					.getTracks()
					.forEach((s) => s.stop);
			}
		};
	}, []);

	return (
		<div className="flex h-screen flex-col">
			<div className="flex-1 overflow-hidden p-6">
				<div className={cn("grid h-full w-full gap-4", cols(2))}>
					<Participant videoRef={stream} isMe />
					<Participant videoRef={remoteStream} />
				</div>
			</div>

			<div className="border-t p-6">
				<div className="flex items-center justify-center gap-4">
					<Button variant="secondary">
						<MicOff className="size-6" />
					</Button>

					<Button variant="secondary">
						<VideoOff className="size-6" />
					</Button>

					<Button variant="destructive">
						<Phone className="size-6" />
					</Button>
				</div>
			</div>
		</div>
	);
}
