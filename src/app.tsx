import { Outlet } from "react-router";
import { Indicator } from "./ui/widgets/indicator.widget";
import { StatelessComponent } from "ctrl-state";

export default class App extends StatelessComponent {
  override build() {
    return (
      <>
        <Outlet />
        <Indicator />
      </>
    );
  }
}

