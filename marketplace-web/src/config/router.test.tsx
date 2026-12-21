import { UserRole } from "src/models";
import { routerConfig } from "./router";

test("routes order history to the protected orders page", () => {
  const historyRoute = routerConfig.find((route) => route.path === "/orders/history");

  expect(historyRoute).toBeDefined();
  expect(historyRoute?.isPrivate).toBe(true);
  expect(historyRoute?.component.props.children.props.child.type).toBeDefined();
});
