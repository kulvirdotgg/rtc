import { Header } from "@/components/header";
import { LiveVideoPlayer } from "@/components/live-stream";

export default function Watch() {
	return (
		<>
			<Header />
			<div className="mt-12 grid justify-center rounded">
				<LiveVideoPlayer />
			</div>
		</>
	);
}
