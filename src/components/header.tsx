import Link from "next/link";

export function Header() {
	return (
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
	);
}
