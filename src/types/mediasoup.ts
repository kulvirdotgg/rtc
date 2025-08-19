export type IMessageType =
	| "GET_RTP_CAPABILITIES"
	| "CREATE_RECV_TRANSPORT"
	| "CREATE_SEND_TRANSPORT"
	| "CONNECT_PRODUCER"
	| "CONNECT_CONSUMER"
	| "PRODUCE"
	| "CONSUME"
	| "RESUME"
	| "GET_PRODUCERS";

export interface IWebsocketMessage {
	type: IMessageType;
	data?: any;
}

export type IResponseType =
	| "RTP_CAPABILITIES"
	| "CREATED_RECV_TRANSPORT"
	| "CREATED_SEND_TRANSPORT"
	| "CONNECTED_PRODUCER"
	| "CONNECTED_CONSUMER"
	| "NEW_PRODUCER"
	| "PRODUCED"
	| "CONSUMED"
	| "ALL_PRODUCERS";

export interface IWebsocketResponse {
	type: IResponseType;
	data: any;
}

export interface IPeer {
	id: string; // peerId
	stream: MediaStream;
}
