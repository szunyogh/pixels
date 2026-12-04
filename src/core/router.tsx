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
        Component: App,
        children: [
            { index: true, Component: BoardPage },
            { path: "/impresszum", Component: ImprintPage },
            { path: "/aszf", Component: TermsAndConditionsPage },
            { path: "/adatvedelem", Component: PrivacyPolicyPage },
            { path: "*", Component: NotFoundPage },
        ],
    },
]);