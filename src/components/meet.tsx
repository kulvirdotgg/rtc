"use client";

import { useRef, useEffect } from "react";
import { VideoOff, Phone } from "lucide-react";

import { cn } from "@/lib/utils";
import { gridCols } from "@/lib/grid-style";
import { useMediasoup } from "@/hooks/mediasoup";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { SelfVideoCard, VideoCard } from "./video-card";

// https://developer.mozilla.org/en-US/docs/Web/API/MediaTrackConstraints
const constraints: MediaStreamConstraints = {
	video: {
		height: 1080,
		facingMode: "user",
	},
	audio: false,
};

export function Meeting() {
	const selfStream = useRef<HTMLVideoElement>(null);

	const { sendTransport, remotePeers, disconnect } = useMediasoup();

	useEffect(() => {
		async function turnOnCam() {
			// https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia
			const localStream =
				await navigator.mediaDevices.getUserMedia(constraints);

			if (selfStream.current) {
				selfStream.current.srcObject = localStream;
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
				<div
					className={cn(
						"grid h-full w-full gap-4",
						gridCols(1 + remotePeers.length),
					)}
				>
					<SelfVideoCard videoRef={selfStream} />
					{remotePeers.map((peer) => {
						return <VideoCard key={peer.id} stream={peer.stream} />;
					})}
				</div>
			</div>

			<div className="border-t p-6">
				<div className="flex items-center justify-center gap-4">
					<Button
						variant="secondary"
						onClick={() => {
							toast.message("WELL WELL WELL!!!", {
								description:
									"seems like you need this feature so hire me to implement this feature",
							});
						}}
					>
						<VideoOff className="size-6" />
					</Button>

					<Button variant="destructive" onClick={disconnect}>
						<Phone className="size-6" />
					</Button>
				</div>
			</div>
		</div>
	);
}
