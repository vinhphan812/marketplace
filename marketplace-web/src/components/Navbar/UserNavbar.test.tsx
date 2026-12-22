import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";
import { UserNavbar } from "./UserNavbar";

jest.mock("src/utils", () => ({
  APP_NAME: "Market Place",
  DRAWER_ITEMS: [],
  setCurrentURL: jest.fn(),
  theme: { spacing: () => "8px" },
  TRANSLATE_TERMS: { OPEN_SETTINGS: "Settings", LOGIN_TEXT: "Login", SIGNUP_TEXT: "Sign up" },
  USER_SETTINGS: [],
}));
jest.mock("src/components/Settings", () => ({ DropdownSetting: () => null }));
jest.mock("src/components/NotificationWeb", () => ({ NotificationMenu: () => null }));
jest.mock("src/components/Navbar/UserAvatar", () => ({ UserAvatar: () => null }));
jest.mock("src/stores", () => ({
  useStore: () => ({
    isLoggedIn: false,
    currentUser: null,
    sNotificationWeb: { init: jest.fn() },
    isDone: false,
  }),
}));
jest.mock("src/components/user", () => ({ UserDrawer: () => <div /> }));
jest.mock("src/components/Navbar/SearchInput", () => ({ SearchInput: () => <input aria-label="Search" /> }));

it("keeps the mobile search and authentication actions in a compact horizontal row", () => {
  render(<MemoryRouter><UserNavbar /></MemoryRouter>);

  const searchLayout = document.querySelector(".UNB-SearchLayout");
  const login = screen.getByRole("link", { name: /login/i });
  const signup = screen.getByRole("link", { name: /sign up/i });

  expect(searchLayout).not.toBeNull();
  expect(searchLayout?.getAttribute("style")).toContain("min-width: 0;");
  expect(searchLayout?.getAttribute("style")).toContain("flex-shrink: 1");
  expect(login.getAttribute("style")).toContain("white-space: nowrap");
  expect(signup.getAttribute("style")).toContain("white-space: nowrap");
});
