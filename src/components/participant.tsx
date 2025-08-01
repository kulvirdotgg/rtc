import type { Ref } from "react";

interface IVideoCardProps {
	videoRef: Ref<HTMLVideoElement>;
	isMe?: boolean;
}

export function Participant({ videoRef, isMe }: IVideoCardProps) {
	return (
		<div className="bg-muted flex h-full w-full items-center justify-center overflow-hidden rounded-lg">
			<video ref={videoRef} autoPlay playsInline muted={isMe} />
		</div>
	);
}
