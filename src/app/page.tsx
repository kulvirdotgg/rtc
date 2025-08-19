import Link from "next/link";
import { User } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function Home() {
	return (
		<div className="min-h-screen">
			<header className="flex items-center gap-12 border-b border-gray-800 px-6 py-4">
				<span className="text-xl font-bold text-pink-500">
					Better videos
				</span>
				<nav className="items-center space-x-3">
					<Link
						href="/stream"
						className="hover:text-foreground text-gray-300 transition-colors"
					>
						Stream
					</Link>
					<Link
						href="/watch"
						className="hover:text-foreground text-gray-300 transition-colors"
					>
						Watch
					</Link>
				</nav>
			</header>

			<section className="mx-auto max-w-7xl px-6 py-20">
				<div className="grid grid-cols-2 items-center gap-12">
					<div>
						<h1 className="text-4xl font-extrabold tracking-tight text-white sm:mt-5 sm:text-6xl lg:mt-6 xl:text-6xl">
							<span className="block">Do Video Calls here</span>
							<span className="block pb-3 text-pink-500 sm:pb-5">
								for best experience
							</span>
						</h1>

						<p className="text-lg text-gray-300">
							Higher quality, lower latency video calls. This is
							the best possible way to do video call for gaming
							like{" "}
							<span className="text-pink-500 transition hover:underline">
								among us
							</span>{" "}
							or{" "}
							<span className="text-pink-500 transition hover:underline">
								fallguys.
							</span>
						</p>

						<Link href="/stream">
							<Button className="mt-8 h-14 bg-pink-600 text-lg font-medium text-white shadow-sm hover:bg-pink-700">
								Start streaming yourself
							</Button>
						</Link>
					</div>

					<div className="bg-secondary rounded-2xl border border-gray-800 p-6">
						<div className="mb-4 flex items-center justify-between">
							<div className="flex space-x-2">
								<div className="h-3 w-3 rounded-full bg-gray-600" />
								<div className="h-3 w-3 rounded-full bg-gray-600" />
								<div className="h-3 w-3 rounded-full bg-gray-600" />
							</div>
							<div className="text-xs text-gray-400">
								better-videos.tv/stream
							</div>
						</div>
						<div className="grid aspect-video grid-cols-2 rounded-lg bg-zinc-900">
							<User className="h-full w-full border-r border-b" />
							<User className="h-full w-full border-b border-l" />
							<User className="h-full w-full border-t border-r" />
							<User className="h-full w-full border-t border-l" />
						</div>

						<div className="mt-4 flex items-center justify-between px-2">
							<div className="flex space-x-2">
								<span className="rounded bg-pink-500 px-2 py-1 text-xs font-medium text-white">
									LIVE
								</span>
								<span className="rounded bg-gray-700 px-2 py-1 text-xs text-gray-300">
									4K
								</span>
							</div>
							<div className="text-xs text-gray-400">
								4269 viewers
							</div>
						</div>
					</div>
				</div>
			</section>

			<section className="space-y-12 px-6 py-20">
				<h2 className="text-center text-3xl font-extrabold">
					Check out these nice things people are saying about us
				</h2>
				<div className="mx-auto grid max-w-4xl grid-cols-2 gap-8">
					<Testimonial
						review="the latency is so low that I can detect impostor from real time face expressions."
						user="gamerpro"
					/>
					<Testimonial
						review="please add delay because gamerpro always catches me from my face expressions."
						user="gamernoob"
					/>
				</div>
			</section>
		</div>
	);
}

function Testimonial({ review, user }: { review: string; user: string }) {
	return (
		<div className="group flex items-start gap-4 rounded-lg border px-6 py-4">
			<div className="h-10 w-10 flex-shrink-0 rounded-full bg-gray-700 group-hover:border-2 group-hover:border-zinc-100"></div>
			<div>
				<p className="mb-2 text-sm text-gray-300">
					&quot;{review}&quot;
				</p>
				<p className="text-xs text-gray-500">@{user}</p>
			</div>
		</div>
	);
}
