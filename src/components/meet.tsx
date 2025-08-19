"use client";

import { useRef, useEffect, useState } from "react";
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
};

export function Meeting() {
	const selfStream = useRef<HTMLVideoElement>(null);

	const { sendMessage, sendTransport, remotePeers, disconnect } =
		useMediasoup();

	const [callStarted, setCallStarted] = useState(false);
	const [videoOn, setVideoOn] = useState(false);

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

			setVideoOn(true);
		}
		turnOnCam().catch((err) => {
			toast.error(err);
		});
	}, [sendTransport]);

	function startCall() {
		if (!videoOn) {
			toast.error("Turn on camera first!!!", {
				description:
					"We wouldn't let you in unless you turn your camera on.",
			});

			return;
		}

		sendMessage({ type: "GET_PRODUCERS" });

		setCallStarted(true);
		toast.success("Joined the call wow!!!!");
	}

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
					{callStarted ? (
						<>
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
						</>
					) : (
						<Button
							className="mt-8 h-14 bg-pink-600 text-lg font-medium text-white shadow-sm hover:bg-pink-700"
							onClick={startCall}
						>
							Start Call
						</Button>
					)}
				</div>
			</div>
		</div>
	);
}
