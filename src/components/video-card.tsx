"use client";

import { useEffect, useRef, type RefObject } from "react";

export function VideoCard({ stream }: { stream: MediaStream }) {
	const videoRef = useRef<HTMLVideoElement>(null);

	useEffect(() => {
		if (videoRef.current) {
			videoRef.current.srcObject = stream;
		}
	}, [stream]);

	return (
		<div className="bg-muted flex h-full w-full items-center justify-center overflow-hidden rounded-lg">
			<video ref={videoRef} autoPlay playsInline />
		</div>
	);
}

export function SelfVideoCard({
	videoRef,
}: {
	videoRef: RefObject<HTMLVideoElement | null>;
}) {
	return (
		<div className="bg-muted flex h-full w-full items-center justify-center overflow-hidden rounded-lg">
			<video ref={videoRef} autoPlay playsInline muted />
		</div>
	);
}
