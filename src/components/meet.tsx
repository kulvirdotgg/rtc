"use client";

import { useRef, useEffect } from "react";
import { MicOff, VideoOff, Phone } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Participant } from "./participant";
import { useMediasoup } from "@/hooks/mediasoup";

// https://developer.mozilla.org/en-US/docs/Web/API/MediaTrackConstraints
const constraints: MediaStreamConstraints = {
	video: {
		height: 1080,
		facingMode: "user",
	},
	audio: false,
};

function cols(count: number): string {
	if (count === 1) {
		return "grid-cols-1";
	} else if (count <= 4) {
		return "grid-cols-2";
	}

	return "grid-cols-3";
}

export function Meeting() {
	const stream = useRef<HTMLVideoElement>(null);

	const { sendTransport } = useMediasoup();

	useEffect(() => {
		async function turnOnCam() {
			// https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia
			const localStream =
				await navigator.mediaDevices.getUserMedia(constraints);

			if (stream.current) {
				stream.current.srcObject = localStream;
			}

			sendTransport.current?.produce({
				track: localStream.getVideoTracks().at(0),
			});
		}
		turnOnCam();
	}, []);

	return (
		<div className="flex h-screen flex-col">
			<div className="flex-1 overflow-hidden p-6">
				<div className={cn("grid h-full w-full gap-4", cols(1))}>
					<Participant videoRef={stream} isMe />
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
