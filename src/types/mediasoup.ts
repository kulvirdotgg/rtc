export type IMessageType =
	| "GET_RTP_CAPABILITIES"
	| "CREATE_RECV_TRANSPORT"
	| "CREATE_SEND_TRANSPORT"
	| "CONNECT_PRODUCER"
	| "PRODUCE";

export interface IWebsocketMessage {
	type: IMessageType;
	data?: any;
}

export type IResponseType =
	| "RTP_CAPABILITIES"
	| "CREATED_RECV_TRANSPORT"
	| "CREATED_SEND_TRANSPORT"
	| "CONNECTED_PRODUCER"
	| "NEW_PRODUCER"
	| "PRODUCED";

export interface IWebsocketResponse {
	type: IResponseType;
	data: any;
}
