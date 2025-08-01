import { serve, randomUUIDv7, type ServerWebSocket } from "bun";

interface ISocketData {
	id: string;
}

const connected = new Set<ServerWebSocket<ISocketData>>();

serve({
	port: 42069,
	websocket: {
		open(ws: ServerWebSocket<ISocketData>) {
			connected.add(ws);
			console.info("connected client: ", ws.data.id);
		},
		message(ws, msg) {
			for (const c of connected) {
				if (c !== ws && c.readyState === 1) {
					console.info(
						"client",
						ws.data.id,
						"sending to ",
						c.data.id,
					);
					console.log("the message is \n", msg);
					c.send(msg);
				}
			}
		},
		close(ws) {
			connected.delete(ws);
			console.info("disconnected client: ", ws.data.id);
		},
	},
	routes: {
		"/api/v1/status": () => {
			return Response.json({
				message: "uWu :3",
			});
		},
		"/api/*": Response.json({ message: "Not found" }, { status: 404 }),
	},
	fetch(req, server) {
		const { pathname } = new URL(req.url);

		if (
			pathname === "/ws" &&
			server.upgrade(req, {
				data: {
					id: randomUUIDv7(),
				},
			})
		)
			return;

		return new Response("Not Found", { status: 404 });
	},
});
