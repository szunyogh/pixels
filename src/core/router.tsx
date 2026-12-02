import { createBrowserRouter } from "react-router";
import BoardPage from "../ui/pages/board.page";
import App from "../App";

export const router = createBrowserRouter([
    {
        path: "/",
        Component: App,
        children: [
            { index: true, Component: BoardPage },
            //{ path: "/impresszum", Component: CounterScreen },
            //{ path: "/aszf", Component: CounterScreen },
            //{ path: "/adatvedelem", Component: CounterScreen },
            //{ path: "*", Component: NotFoundPage },
        ],
    },
]);