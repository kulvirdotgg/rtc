"use client";

import { useRef, useEffect } from "react";
import { MicOff, VideoOff, Phone } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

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

function cols(count: number): string {
	if (count === 1) {
		return "grid-cols-1";
	} else if (count <= 4) {
		return "grid-cols-2";
	}

	return "grid-cols-3";
}

export function VideoCall() {
	const videoRef = useRef<HTMLVideoElement>(null);
	const streamRef = useRef<MediaStream | null>(null);

	useEffect(() => {
		(async () => {
			// https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia
			try {
				const stream =
					await navigator.mediaDevices.getUserMedia(constraints);

				if (videoRef.current) {
					videoRef.current.srcObject = stream;
				}
				streamRef.current = stream;
			} catch (err) {
				if (err instanceof Error) {
					console.error(err.name);
				}
				console.warn(err);
			}
		})();

		return () => {
			if (streamRef && streamRef.current) {
				streamRef.current.getTracks().forEach((t) => t.stop());
			}
			videoRef.current = null;
		};
	}, []);

	return (
		<div className="flex h-screen flex-col">
			<div className="flex-1 overflow-hidden p-6">
				<div className={cn("grid h-full w-full gap-4", cols(1))}>
					<div className="bg-muted flex h-full w-full items-center justify-center overflow-hidden rounded-lg">
						<video ref={videoRef} autoPlay playsInline muted />
					</div>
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
