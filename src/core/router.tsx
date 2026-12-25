import { createBrowserRouter } from "react-router";
import BoardPage from "../ui/pages/board.page";
import ImprintPage from "../ui/pages/imprint.page";
import App from "../app";
import TermsAndConditionsPage from "../ui/pages/terms_and_conditions.page";
import PrivacyPolicyPage from "../ui/pages/privacy_policy.page";
import NotFoundPage from "../ui/pages/not_found.page";

export const router = createBrowserRouter([
    {
        path: "/",
        element: <App />,
        children: [
            { index: true, element: <BoardPage /> },
            { path: "/impresszum", element: <ImprintPage /> },
            { path: "/aszf", element: <TermsAndConditionsPage /> },
            { path: "/adatvedelem", element: <PrivacyPolicyPage /> },
            { path: "*", element: <NotFoundPage /> },
        ],
    },
]);