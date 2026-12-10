import { Outlet } from "react-router";
import { Indicator } from "./ui/widgets/indicator.widget";

export default function App() {
  return (
    <>
      <Outlet />
      <Indicator />
    </>
  );
}
