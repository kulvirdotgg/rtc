import { Header } from "@/components/header";

export default async function Watch() {
	const res = await fetch("http://localhost:42069/api/v1/live");
	const { producers } = await res.json();

	return (
		<>
			<Header />
			{producers.length === 0 && (
				<h2 className="items-center text-center text-4xl font-extrabold">
					kekw!!! everyone is AFK. maybe go and touch some grass.
				</h2>
			)}
			<div className="grid grid-cols-2 gap-4 px-6 py-8">
				{producers.map((p: any) => (
					<div
						key={p.producerId}
						className="min-h-60 rounded-lg border-2"
					>
						{p.producerId}: {p.url}
					</div>
				))}
			</div>
		</>
	);
}
