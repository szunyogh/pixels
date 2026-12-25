import { HubConnection, HubConnectionBuilder } from "@microsoft/signalr";
import { API_URL } from "./api/api";
import { Provider } from "ctrl-state";

export const boardHubService = new Provider(() => new BoardHubService());

export class BoardHubService {
    private connection?: HubConnection;
    private startTimer?: number;

    connect(onChanged: () => void): void {
        this.disconnect();

        const connection = new HubConnectionBuilder()
            .withUrl(`${API_URL}/hubs/board`)
            .withAutomaticReconnect()
            .build();

        connection.on("regionsChanged", onChanged);
        connection.onreconnected(() => onChanged());

        this.connection = connection;

        this.startTimer = window.setTimeout(() => void this.start(connection), 0);
    }

    private async start(connection: HubConnection): Promise<void> {
        try {
            await connection.start();
        } catch (e) {
            if (this.connection !== connection) return;

            console.warn("[BoardHubService] failed to connect", e);
        }
    }

    disconnect(): void {
        window.clearTimeout(this.startTimer);
        this.startTimer = undefined;

        void this.connection?.stop();
        this.connection = undefined;
    }
}

//useEffect(() => {
//    const hub = new BoardHub();
//    hub.connect(reload);
//    return () => hub.disconnect();
//}, []);